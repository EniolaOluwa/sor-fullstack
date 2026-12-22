import "server-only";
import {
  GATEKEEPER_THEME,
  gatekeeperBibleStudyGroupLabel,
  type GatekeeperSmsStatus,
} from "@/lib/gatekeeper/constants";
import { toKudiPhone } from "@/lib/gatekeeper/phone";
import { gatekeeperCardUrl } from "@/lib/gatekeeper/urls";
import {
  getGatekeeperProgramUrl,
  getKudiSmsConfig,
} from "../gatekeeper/config";
import {
  claimGatekeeperGroupSmsBatch,
  getGatekeeperGroupSmsStats,
  recordGatekeeperGroupSmsAccepted,
  recordGatekeeperGroupSmsFailed,
  recordGatekeeperGroupSmsNotConfigured,
  requeueGatekeeperGroupSms,
  type GatekeeperGroupSmsStats,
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

export type GatekeeperSmsReadiness = {
  ready: boolean;
  kudiConfigured: boolean;
  programUrl: string | null;
};

export type GatekeeperGroupSmsBatchResult = {
  processed: number;
  accepted: number;
  failed: number;
  stats: GatekeeperGroupSmsStats;
};

export function getGatekeeperSmsReadiness(): GatekeeperSmsReadiness {
  const kudiConfigured = Boolean(getKudiSmsConfig());
  const programUrl = getGatekeeperProgramUrl();
  return {
    ready: kudiConfigured && Boolean(programUrl),
    kudiConfigured,
    programUrl,
  };
}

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
    | "fullName"
    | "registrationNumber"
    | "cardToken"
    | "bibleStudyGroup"
    | "group"
  >,
  programUrl: string,
): string {
  const firstName = registration.fullName.split(" ")[0] || registration.fullName;
  const cardUrl = gatekeeperCardUrl(registration.cardToken);

  if (registration.group === "invitee") {
    return `Dear ${firstName}, thank you for accepting our invitation to ${GATEKEEPER_THEME}! Your registration number is ${registration.registrationNumber}. Download the programme: ${programUrl} View your ID card: ${cardUrl}`;
  }

  const bibleGroup =
    registration.bibleStudyGroup !== null
      ? ` Your Bible Study Group is ${gatekeeperBibleStudyGroupLabel(registration.bibleStudyGroup)}.`
      : "";
  return `Welcome to ${GATEKEEPER_THEME}, ${firstName}! Your registration number is ${registration.registrationNumber}.${bibleGroup} Download the programme: ${programUrl} View your ID card: ${cardUrl}`;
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

    const promotional = config.route === "promotional";
    if (promotional) form.append("gateway", "2");

    const response = await fetch(
      `${config.baseUrl}/${promotional ? "sms" : "corporate"}`,
      {
        method: "POST",
        body: form,
        signal: AbortSignal.timeout(8000),
      },
    );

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

async function deliverClaimedGroupSms(
  registration: GatekeeperRegistration,
  programUrl: string | null,
): Promise<GatekeeperSmsStatus> {
  if (!programUrl || !getKudiSmsConfig()) {
    await recordGatekeeperGroupSmsNotConfigured(registration.id);
    return "not_configured";
  }

  const result = await sendKudiSmsMessage(
    registration.phone,
    buildGatekeeperWelcomeMessage(registration, programUrl),
  );

  if (result.ok) {
    await recordGatekeeperGroupSmsAccepted(registration.id, result.messageId);
    return "accepted";
  }

  await recordGatekeeperGroupSmsFailed(registration.id, result.error);
  return "failed";
}

/**
 * Claims and delivers one batch of assignment SMSs. The caller (the dashboard
 * progress loop or a post-registration task) keeps calling until no queued
 * messages remain. Claiming is atomic, so overlapping callers cannot send the
 * same participant twice.
 */
export async function processGatekeeperGroupSmsQueue({
  limit = 10,
  registrationId,
}: {
  limit?: number;
  registrationId?: string;
} = {}): Promise<GatekeeperGroupSmsBatchResult> {
  const readiness = getGatekeeperSmsReadiness();
  if (!readiness.ready) {
    return {
      processed: 0,
      accepted: 0,
      failed: 0,
      stats: await getGatekeeperGroupSmsStats(),
    };
  }

  const claimed = await claimGatekeeperGroupSmsBatch({
    limit,
    registrationId,
  });

  let accepted = 0;
  let failed = 0;

  for (const registration of claimed) {
    const status = await deliverClaimedGroupSms(
      registration,
      readiness.programUrl,
    );
    if (status === "accepted") accepted += 1;
    else if (status === "failed") failed += 1;
  }

  return {
    processed: claimed.length,
    accepted,
    failed,
    stats: await getGatekeeperGroupSmsStats(),
  };
}

/**
 * Manual resend from a registration page. The cooldown/rate limits live in the
 * action; this only re-queues the row and delivers it immediately.
 */
export async function resendGatekeeperGroupSms(
  id: string,
): Promise<GatekeeperSmsStatus> {
  const readiness = getGatekeeperSmsReadiness();
  if (!readiness.ready) return "not_configured";

  const queued = await requeueGatekeeperGroupSms(id);
  if (!queued) return "failed";

  const result = await processGatekeeperGroupSmsQueue({
    limit: 1,
    registrationId: id,
  });
  if (result.accepted > 0) return "accepted";
  if (result.failed > 0) return "failed";
  return result.stats.pending > 0 ? "pending" : "failed";
}
