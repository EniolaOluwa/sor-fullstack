import "server-only";
import { createHash } from "node:crypto";

export type KudiSmsConfig = {
  apiToken: string;
  senderId: string;
  baseUrl: string;
};

export type EnvGatekeeperAdmin = {
  email: string;
  password: string;
  name: string;
  credentialVersion: string;
};

function envValue(name: string): string | null {
  const value = process.env[name]?.trim();
  return value ? value : null;
}

/**
 * KudiSMS corporate SMS configuration. Disabled unless both the API token and
 * an approved corporate sender ID are present. `KUDISMS_BASE_URL` is optional
 * and exists for staging/mock endpoints; it defaults to KudiSMS's API root.
 */
export function getKudiSmsConfig(): KudiSmsConfig | null {
  const apiToken = envValue("KUDISMS_API_TOKEN");
  const senderId = envValue("KUDISMS_SENDER_ID");
  if (!apiToken || !senderId) return null;

  return {
    apiToken,
    senderId,
    baseUrl: (envValue("KUDISMS_BASE_URL") ?? "https://my.kudisms.net/api").replace(
      /\/$/,
      "",
    ),
  };
}

function credentialVersion(email: string, password: string): string {
  return createHash("sha256")
    .update(`${email}\0${password}`)
    .digest("hex");
}

/**
 * The dedicated Gatekeeper-only account. Disabled unless both email and
 * password are present. Its session is revoked automatically when either
 * credential changes because the cookie stores this credential fingerprint.
 */
export function getGatekeeperEnvAdmin(): EnvGatekeeperAdmin | null {
  const email = envValue("GATEKEEPER_ADMIN_EMAIL")?.toLowerCase();
  const password = process.env.GATEKEEPER_ADMIN_PASSWORD;
  if (!email || !password) return null;

  return {
    email,
    password,
    name: envValue("GATEKEEPER_ADMIN_NAME") ?? "Gatekeeper Admin",
    credentialVersion: credentialVersion(email, password),
  };
}
