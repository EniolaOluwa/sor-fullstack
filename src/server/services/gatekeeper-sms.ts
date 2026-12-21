import "server-only";
import {
  GATEKEEPER_THEME,
  type GatekeeperSmsStatus,
} from "@/lib/gatekeeper/constants";
import { toKudiPhone } from "@/lib/gatekeeper/phone";
import { gatekeeperCardUrl } from "@/lib/gatekeeper/urls";
import { getKudiSmsConfig } from "../gatekeeper/config";
import {
  beginGatekeeperSmsAttempt,
  recordGatekeeperSmsAccepted,
  recordGatekeeperSmsFailed,
  recordGatekeeperSmsNotConfigured,
  type GatekeeperRegistration,
} from "./gatekeeper";

type SendResult =
  | { ok: true; messageId: string | null }
  | { ok: false; error: string };

type KudiSmsResponse = {
  status?: unknown;
  error_code?: unknown;
  data?: unknown;
  msg?: unknown;
  status_msg?: unknown;
  message?: unknown;
};

/** KudiSMS corporate responses carry `recipient|reference` in `data`. */
function extractKudiReference(data: unknown): string | null {
  const value = Array.isArray(data) ? data[0] : data;
  if (typeof value !== "string" || !value.trim()) return null;

  const separator = value.lastIndexOf("|");
  const reference = (separator >= 0 ? value.slice(separator + 1) : value).trim();
  return reference || null;
}

function providerErrorMessage(body: KudiSmsResponse): string | null {
  for (const candidate of [body.msg, body.status_msg, body.message]) {
    if (typeof candidate === "string" && candidate.trim()) {
      return candidate.trim().slice(0, 200);
    }
  }
  return null;
}

export function buildGatekeeperWelcomeMessage(
  registration: Pick<
    GatekeeperRegistration,
    "fullName" | "registrationNumber" | "cardToken"
  >,
): string {
  const firstName = registration.fullName.split(" ")[0] || registration.fullName;
  return `Welcome to ${GATEKEEPER_THEME}, ${firstName}! Your registration number is ${registration.registrationNumber}. View your ID card: ${gatekeeperCardUrl(registration.cardToken)}`;
}

async function sendKudiSmsMessage(
  phone: string,
  message: string,
): Promise<SendResult> {
  const config = getKudiSmsConfig();
  if (!config) return { ok: false, error: "KudiSMS is not configured." };

  try {
    // Native FormData lets fetch set the multipart boundary automatically.
    const form = new FormData();
    form.append("token", config.apiToken);
    form.append("senderID", config.senderId);
    form.append("recipients", toKudiPhone(phone));
    form.append("message", message);

    const response = await fetch(`${config.baseUrl}/corporate`, {
      method: "POST",
      body: form,
      signal: AbortSignal.timeout(8000),
    });

    let data: unknown = null;
    try {
      data = await response.json();
    } catch {
      // Non-JSON error responses are handled below.
    }

    const body = (data ?? {}) as KudiSmsResponse;
    const providerMessage = providerErrorMessage(body);
    const accepted =
      String(body.status ?? "").toLowerCase() === "success" &&
      String(body.error_code ?? "") === "000";

    if (!response.ok) {
      return {
        ok: false,
        error: providerMessage ?? `KudiSMS returned HTTP ${response.status}.`,
      };
    }

    if (!accepted) {
      return {
        ok: false,
        error: providerMessage ?? "KudiSMS did not accept the message.",
      };
    }

    return { ok: true, messageId: extractKudiReference(body.data) };
  } catch (error) {
    const name = error instanceof Error ? error.name : "";
    if (name === "TimeoutError" || name === "AbortError") {
      return { ok: false, error: "KudiSMS request timed out." };
    }
    return { ok: false, error: "Could not reach KudiSMS." };
  }
}

/**
 * Best-effort welcome SMS. Never throws: provider or network failures are
 * recorded on the registration so an admin can retry from the dashboard.
 */
export async function sendGatekeeperWelcomeSms(
  registration: Pick<
    GatekeeperRegistration,
    "id" | "fullName" | "registrationNumber" | "cardToken" | "phone"
  >,
): Promise<GatekeeperSmsStatus> {
  const config = getKudiSmsConfig();
  if (!config) {
    await recordGatekeeperSmsNotConfigured(registration.id);
    return "not_configured";
  }

  const attempt = await beginGatekeeperSmsAttempt(registration.id);
  if (attempt === null) return "failed";

  const result = await sendKudiSmsMessage(
    registration.phone,
    buildGatekeeperWelcomeMessage(registration),
  );

  if (result.ok) {
    await recordGatekeeperSmsAccepted(registration.id, result.messageId);
    return "accepted";
  }

  await recordGatekeeperSmsFailed(registration.id, result.error);
  return "failed";
}
