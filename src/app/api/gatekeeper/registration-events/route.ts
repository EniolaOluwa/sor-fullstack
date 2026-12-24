import { connection } from "next/server";
import { GATEKEEPER_REGISTRATION_WELCOME_EVENT } from "@/lib/gatekeeper/registration-events";
import { subscribeGatekeeperRegistrationEvents } from "@/server/gatekeeper/registration-events";

/**
 * Public, live-only SSE feed for the QR registration display. It carries only
 * a registrant's display name — never contact details, group, or identifiers.
 */

const HEARTBEAT_INTERVAL_MS = 20_000;
const RECONNECT_DELAY_MS = 5_000;

const SSE_HEADERS = {
  "Content-Type": "text/event-stream; charset=utf-8",
  "Cache-Control": "no-cache, no-store, no-transform",
  Connection: "keep-alive",
  "X-Accel-Buffering": "no",
  "X-Content-Type-Options": "nosniff",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
  "Referrer-Policy": "no-referrer",
};

export async function GET(request: Request) {
  await connection();

  const encoder = new TextEncoder();
  let stop = () => {};

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let active = true;
      let unsubscribe: (() => void) | null = null;
      let heartbeat: ReturnType<typeof setInterval> | null = null;

      const cleanup = () => {
        if (!active) return;
        active = false;
        request.signal.removeEventListener("abort", cleanup);

        if (heartbeat !== null) {
          clearInterval(heartbeat);
          heartbeat = null;
        }

        const unsubscribeNow = unsubscribe;
        unsubscribe = null;
        unsubscribeNow?.();

        try {
          controller.close();
        } catch {
          // The stream was already cancelled or its request aborted.
        }
      };
      stop = cleanup;

      const send = (chunk: string) => {
        if (!active) return;
        try {
          controller.enqueue(encoder.encode(chunk));
        } catch {
          cleanup();
        }
      };

      if (request.signal.aborted) {
        cleanup();
        return;
      }

      request.signal.addEventListener("abort", cleanup, { once: true });

      send(`retry: ${RECONNECT_DELAY_MS}\n\n`);
      heartbeat = setInterval(() => {
        send(": keep-alive\n\n");
      }, HEARTBEAT_INTERVAL_MS);

      try {
        const unsubscribeEvents =
          await subscribeGatekeeperRegistrationEvents((event) => {
            send(
              `event: ${GATEKEEPER_REGISTRATION_WELCOME_EVENT}\ndata: ${JSON.stringify(event)}\n\n`,
            );
          });

        if (!active) {
          unsubscribeEvents();
          return;
        }
        unsubscribe = unsubscribeEvents;
      } catch {
        cleanup();
      }
    },
    cancel() {
      stop();
    },
  });

  return new Response(stream, { headers: SSE_HEADERS });
}
