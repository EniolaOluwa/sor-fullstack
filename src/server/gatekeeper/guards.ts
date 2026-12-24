import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import {
  canDeleteOrExport,
  GATEKEEPER_ADMIN_ROLES,
  type GatekeeperActorRole,
} from "@/lib/gatekeeper/constants";
import { getCurrentAdmin } from "@/server/auth/guards";
import { getGatekeeperEnvAdmin } from "./config";
import { getGatekeeperSession } from "./session";

export type GatekeeperActor = {
  id: string;
  name: string;
  email: string;
  role: GatekeeperActorRole;
  /** Existing SOR admins can also open /admin; env admins cannot. */
  source: "sor" | "env";
};

function safeEqual(a: string, b: string): boolean {
  return timingSafeEqual(
    createHash("sha256").update(a).digest(),
    createHash("sha256").update(b).digest(),
  );
}

/**
 * Resolves the current Gatekeeper actor from either:
 * 1. an existing SOR admin session whose role is admin/superadmin, or
 * 2. the dedicated Gatekeeper env-admin session.
 *
 * CMS sessions are never consulted and cannot grant access.
 */
export async function getGatekeeperActor(): Promise<GatekeeperActor | null> {
  const admin = await getCurrentAdmin();

  if (
    admin &&
    (GATEKEEPER_ADMIN_ROLES as readonly string[]).includes(admin.role)
  ) {
    return {
      id: admin.id,
      name: admin.name,
      email: admin.email,
      role: admin.role as "admin" | "superadmin",
      source: "sor",
    };
  }

  const session = await getGatekeeperSession();
  const stored = session.envAdmin;
  const current = getGatekeeperEnvAdmin();

  if (
    stored &&
    current &&
    stored.expiresAt > Date.now() &&
    stored.email === current.email &&
    safeEqual(stored.credentialVersion, current.credentialVersion)
  ) {
    return {
      id: "env-gatekeeper-admin",
      name: current.name,
      email: current.email,
      role: "gatekeeper",
      source: "env",
    };
  }

  return null;
}

/** Throws unless the request is authenticated for Gatekeeper. */
export async function requireGatekeeperActor(): Promise<GatekeeperActor> {
  const actor = await getGatekeeperActor();
  if (!actor) {
    throw new Error("Unauthorized");
  }
  return actor;
}

export function actorCanDeleteOrExport(actor: GatekeeperActor): boolean {
  return canDeleteOrExport(actor.role);
}
