import "server-only";
import { createHash } from "node:crypto";
import { publicAppUrl } from "@/lib/urls";

export type KudiSmsRoute = "corporate" | "promotional";

export type KudiSmsConfig = {
  apiToken: string;
  senderId: string;
  baseUrl: string;
  route: KudiSmsRoute;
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
 * KudiSMS configuration. Disabled unless both the API token and an approved
 * sender ID are present. `KUDISMS_ROUTE` defaults to `corporate`; set it to
 * `promotional` to use an approved promotional sender ID via `/sms` (note:
 * DND numbers will not receive promotional-route messages).
 * `KUDISMS_BASE_URL` is optional and exists for staging/mock endpoints.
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
    route:
      envValue("KUDISMS_ROUTE")?.toLowerCase() === "promotional"
        ? "promotional"
        : "corporate",
  };
}

export type ResendConfig = {
  apiKey: string;
  fromEmail: string;
  fromName: string;
  replyTo: string | null;
  baseUrl: string;
};

const EMAIL_PATTERN = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;

function validEmailAddress(name: string): string | null {
  const value = envValue(name);
  return value && EMAIL_PATTERN.test(value) ? value : null;
}

/**
 * Resend transactional email configuration. Disabled unless both the API key
 * and a valid From address are present. `RESEND_BASE_URL` is optional and
 * exists for staging/mock endpoints; it defaults to Resend's API root.
 */
export function getResendConfig(): ResendConfig | null {
  const apiKey = envValue("RESEND_API_KEY");
  const fromEmail = validEmailAddress("RESEND_FROM_EMAIL");
  if (!apiKey || !fromEmail) return null;

  const rawBaseUrl = envValue("RESEND_BASE_URL") ?? "https://api.resend.com";
  try {
    const parsed = new URL(rawBaseUrl);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
  } catch {
    return null;
  }

  const fromName = (envValue("RESEND_FROM_NAME") ?? "DLCF Lugbe")
    .replace(/[<>"\r\n]/g, "")
    .trim();

  return {
    apiKey,
    fromEmail,
    fromName: fromName || "DLCF Lugbe",
    replyTo: validEmailAddress("RESEND_REPLY_TO"),
    baseUrl: rawBaseUrl.replace(/\/$/, ""),
  };
}

/**
 * Public absolute URL for the logo shown in transactional emails. Defaults to
 * the app's own `/dlcflogo.jpeg`; set `EMAIL_LOGO_URL` to move it elsewhere.
 */
export function getEmailLogoUrl(): string {
  const override = envValue("EMAIL_LOGO_URL");
  if (override) {
    try {
      const parsed = new URL(override);
      if (parsed.protocol === "https:" || parsed.protocol === "http:") {
        return parsed.toString();
      }
    } catch {
      // Fall through to the app-hosted logo.
    }
  }
  return `${publicAppUrl()}/dlcflogo.jpeg`;
}

const PROGRAM_URL_MAX_LENGTH = 2048;

/**
 * Fixed public download link for the retreat programme. It is shown on the
 * dashboard and included in every participant SMS. Only absolute HTTPS URLs
 * are accepted; an invalid value behaves like an unset value.
 */
export function getGatekeeperProgramUrl(): string | null {
  const raw = envValue("GATEKEEPER_PROGRAM_URL");
  if (!raw || raw.length > PROGRAM_URL_MAX_LENGTH) return null;

  try {
    const url = new URL(raw);
    if (url.protocol !== "https:") return null;
    return url.toString();
  } catch {
    return null;
  }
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
