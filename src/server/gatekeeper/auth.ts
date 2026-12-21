import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import {
  getGatekeeperEnvAdmin,
  type EnvGatekeeperAdmin,
} from "./config";

function sha256(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

function safeEqual(a: string, b: string): boolean {
  return timingSafeEqual(sha256(a), sha256(b));
}

/**
 * Verifies credentials for the environment-only Gatekeeper admin. Always
 * hashes both inputs so a missing/mismatched email does not short-circuit the
 * password comparison.
 */
export function verifyEnvGatekeeperCredentials(
  email: string,
  password: string,
): EnvGatekeeperAdmin | null {
  const admin = getGatekeeperEnvAdmin();
  if (!admin) return null;

  const normalizedEmail = email.trim().toLowerCase();
  const emailOk = safeEqual(normalizedEmail, admin.email);
  const passwordOk = safeEqual(password, admin.password);

  return emailOk && passwordOk ? admin : null;
}

export function envGatekeeperEmailMatches(email: string): boolean {
  const admin = getGatekeeperEnvAdmin();
  if (!admin) return false;
  return email.trim().toLowerCase() === admin.email;
}
