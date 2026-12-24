import "server-only";
import { randomUUID } from "node:crypto";
import postgres from "postgres";
import {
  gatekeeperRegistrationWelcomeSchema,
  type GatekeeperRegistrationWelcomeEvent,
} from "@/lib/gatekeeper/registration-events";
import { sql } from "../db/client";

/**
 * Live registration welcomes. Registrations are announced through Postgres
 * NOTIFY so every app instance can forward them to its own QR displays with a
 * single shared LISTEN connection per process.
 */

const GATEKEEPER_REGISTRATION_WELCOME_CHANNEL =
  "gatekeeper_registration_welcome";

type Subscriber = (event: GatekeeperRegistrationWelcomeEvent) => void;

type ListenerHandle = { close(): Promise<void> };

type RegistrationEventsHub = {
  subscribers: Set<Subscriber>;
  listener: ListenerHandle | null;
  /** Serialises listener start/stop so concurrent connections cannot race. */
  sync: Promise<void>;
};

const globalForRegistrationEvents = globalThis as unknown as {
  __gatekeeperRegistrationEventsHub?: RegistrationEventsHub;
};

const hub: RegistrationEventsHub =
  globalForRegistrationEvents.__gatekeeperRegistrationEventsHub ??
  (globalForRegistrationEvents.__gatekeeperRegistrationEventsHub = {
    subscribers: new Set(),
    listener: null,
    sync: Promise.resolve(),
  });

function forwardNotification(payload: string): void {
  let raw: unknown;
  try {
    raw = JSON.parse(payload);
  } catch {
    return;
  }

  const parsed = gatekeeperRegistrationWelcomeSchema.safeParse(raw);
  if (!parsed.success) return;

  for (const subscriber of [...hub.subscribers]) {
    try {
      subscriber(parsed.data);
    } catch (error) {
      console.error(
        "Gatekeeper registration event subscriber failed:",
        error instanceof Error ? error.message : "unknown error",
      );
    }
  }
}

async function openListener(): Promise<ListenerHandle> {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not set.");

  // A dedicated client lets the final disconnect close the LISTEN connection
  // completely instead of leaving postgres.js's shared listen client alive.
  const listenerSql = postgres(connectionString, { max: 1 });
  let listener: Awaited<ReturnType<typeof listenerSql.listen>>;

  try {
    listener = await listenerSql.listen(
      GATEKEEPER_REGISTRATION_WELCOME_CHANNEL,
      forwardNotification,
    );
  } catch (error) {
    await listenerSql.end({ timeout: 0 }).catch(() => undefined);
    throw error;
  }

  return {
    async close() {
      await listener.unlisten().catch((error: unknown) => {
        console.error(
          "Gatekeeper registration listener cleanup failed:",
          error instanceof Error ? error.message : "unknown error",
        );
      });
      await listenerSql.end({ timeout: 0 }).catch((error: unknown) => {
        console.error(
          "Gatekeeper registration listener disconnect failed:",
          error instanceof Error ? error.message : "unknown error",
        );
      });
    },
  };
}

async function reconcileListener(): Promise<void> {
  if (hub.subscribers.size > 0) {
    if (hub.listener) return;

    const listener = await openListener();

    // The last display may have left while the LISTEN was connecting.
    if (hub.subscribers.size === 0) {
      await listener.close();
      return;
    }

    hub.listener = listener;
    return;
  }

  if (!hub.listener) return;

  const listener = hub.listener;
  hub.listener = null;
  await listener.close();
}

function queueListenerSync(): Promise<void> {
  const run = hub.sync.then(reconcileListener);
  // Keep the chain usable even when one reconcile fails; the caller handles it.
  hub.sync = run.catch(() => undefined);
  return run;
}

function reportListenerError(error: unknown): void {
  console.error(
    "Gatekeeper registration event listener failed:",
    error instanceof Error ? error.message : "unknown error",
  );
}

/**
 * Subscribe an SSE connection to live registration welcomes. The returned
 * function is idempotent and removes the subscriber immediately; the shared
 * Postgres LISTEN connection is released once the final subscriber leaves.
 */
export async function subscribeGatekeeperRegistrationEvents(
  subscriber: Subscriber,
): Promise<() => void> {
  hub.subscribers.add(subscriber);

  try {
    await queueListenerSync();
  } catch (error) {
    hub.subscribers.delete(subscriber);
    void queueListenerSync().catch(() => undefined);
    reportListenerError(error);
    throw error;
  }

  let subscribed = true;
  return () => {
    if (!subscribed) return;
    subscribed = false;
    hub.subscribers.delete(subscriber);
    if (hub.subscribers.size === 0) {
      void queueListenerSync().catch(() => undefined);
    }
  };
}

/**
 * Best-effort live welcome for a committed registration. Never throws: a
 * notification failure must not fail or delay the participant's registration.
 */
export async function publishGatekeeperRegistrationWelcome(
  fullName: string,
): Promise<void> {
  const parsed = gatekeeperRegistrationWelcomeSchema.safeParse({
    id: randomUUID(),
    fullName,
  });
  if (!parsed.success) return;

  try {
    await sql.notify(
      GATEKEEPER_REGISTRATION_WELCOME_CHANNEL,
      JSON.stringify(parsed.data),
    );
  } catch (error) {
    console.error(
      "Gatekeeper registration welcome notification failed:",
      error instanceof Error ? error.message : "unknown error",
    );
  }
}
