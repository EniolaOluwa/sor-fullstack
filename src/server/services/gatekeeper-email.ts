import "server-only";
import { Resend } from "resend";
import {
  inviteeNotificationHtml,
  participantNotificationHtml,
} from "@/emails/generated/participant-notification";
import {
  GATEKEEPER_THEME,
  gatekeeperBibleStudyGroupLabel,
  type GatekeeperEmailStatus,
} from "@/lib/gatekeeper/constants";
import { gatekeeperCardUrl } from "@/lib/gatekeeper/urls";
import {
  getEmailLogoUrl,
  getGatekeeperProgramUrl,
  getResendConfig,
  type ResendConfig,
} from "../gatekeeper/config";
import {
  claimGatekeeperEmailBatch,
  getGatekeeperEmailStats,
  recordGatekeeperEmailAccepted,
  recordGatekeeperEmailFailed,
  recordGatekeeperEmailNotConfigured,
  requeueGatekeeperEmail,
  type GatekeeperEmailStats,
  type GatekeeperRegistration,
} from "./gatekeeper";

type SendResult =
  | { ok: true; messageId: string }
  | { ok: false; error: string };

export type GatekeeperEmailReadiness = {
  ready: boolean;
  resendConfigured: boolean;
  programUrl: string | null;
};

export type GatekeeperEmailBatchResult = {
  processed: number;
  accepted: number;
  failed: number;
  stats: GatekeeperEmailStats;
};

export function getGatekeeperEmailReadiness(): GatekeeperEmailReadiness {
  const resendConfigured = Boolean(getResendConfig());
  const programUrl = getGatekeeperProgramUrl();
  return {
    ready: resendConfigured && Boolean(programUrl),
    resendConfigured,
    programUrl,
  };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function fillTemplate(
  template: string,
  values: Record<string, string>,
): string {
  return Object.entries(values).reduce(
    (output, [key, value]) => output.replaceAll(`{{${key}}}`, value),
    template,
  );
}

export function buildGatekeeperNotificationEmail(
  registration: Pick<
    GatekeeperRegistration,
    | "fullName"
    | "registrationNumber"
    | "bibleStudyGroup"
    | "cardToken"
    | "group"
  >,
  programUrl: string,
): { subject: string; html: string; text: string } {
  const firstName =
    registration.fullName.trim().split(/\s+/)[0] || registration.fullName;
  const cardUrl = gatekeeperCardUrl(registration.cardToken);
  const logoUrl = getEmailLogoUrl();
  const groupLabel = gatekeeperBibleStudyGroupLabel(
    registration.bibleStudyGroup,
  );
  const footer = [
    "This is an automated message; replies are not monitored. If you need help, speak to a gatekeeper or the registration desk.",
  ];

  if (registration.group === "invitee") {
    const subject = `You're our invited guest | ${GATEKEEPER_THEME}`;
    const preview = `Your Bible Study Group is ${groupLabel}. Your invitation is confirmed. Download the retreat programme and view your ID card.`;

    const html = fillTemplate(inviteeNotificationHtml, {
      title: escapeHtml(subject),
      preview: escapeHtml(preview),
      theme: escapeHtml(GATEKEEPER_THEME),
      firstName: escapeHtml(firstName),
      groupLabel: escapeHtml(groupLabel),
      registrationNumber: escapeHtml(registration.registrationNumber),
      programUrl: escapeHtml(programUrl),
      cardUrl: escapeHtml(cardUrl),
      logoUrl: escapeHtml(logoUrl),
    });

    const text = [
      "DLCF LUGBE",
      GATEKEEPER_THEME,
      "",
      `Dear ${firstName},`,
      "",
      `Thank you for accepting our invitation to ${GATEKEEPER_THEME}. Your place is confirmed.`,
      "",
      `Bible Study Group: ${groupLabel}`,
      `Registration number: ${registration.registrationNumber}`,
      "",
      `Download the retreat programme: ${programUrl}`,
      `View your ID card: ${cardUrl}`,
      "",
      "Keep your invited guest ID card handy throughout the retreat.",
      "",
      ...footer,
    ].join("\n");

    return { subject, html, text };
  }

  const subject = `Your Bible Study Group and Retreat Programme | ${GATEKEEPER_THEME}`;
  const preview = `Your Bible Study Group is ${groupLabel}. Download the retreat programme and view your ID card.`;

  const html = fillTemplate(participantNotificationHtml, {
    title: escapeHtml(subject),
    preview: escapeHtml(preview),
    theme: escapeHtml(GATEKEEPER_THEME),
    firstName: escapeHtml(firstName),
    groupLabel: escapeHtml(groupLabel),
    registrationNumber: escapeHtml(registration.registrationNumber),
    programUrl: escapeHtml(programUrl),
    cardUrl: escapeHtml(cardUrl),
    logoUrl: escapeHtml(logoUrl),
  });

  const text = [
    "DLCF LUGBE",
    GATEKEEPER_THEME,
    "",
    `Hello ${firstName},`,
    "",
    "Your registration is confirmed and your Bible study group has been assigned.",
    "",
    `Bible Study Group: ${groupLabel}`,
    `Registration number: ${registration.registrationNumber}`,
    "",
    `Download the retreat programme: ${programUrl}`,
    `View your ID card: ${cardUrl}`,
    "",
    "Keep your participant ID card handy throughout the retreat.",
    "",
    ...footer,
  ].join("\n");

  return { subject, html, text };
}

function formatFromAddress(config: ResendConfig): string {
  return `${config.fromName} <${config.fromEmail}>`;
}

async function sendResendEmail(
  to: string,
  subject: string,
  html: string,
  text: string,
): Promise<SendResult> {
  const config = getResendConfig();
  if (!config) return { ok: false, error: "Resend is not configured." };

  try {
    const resend = new Resend(config.apiKey, { baseUrl: config.baseUrl });
    const { data, error } = await resend.emails.send(
      {
        from: formatFromAddress(config),
        to: [to],
        subject,
        html,
        text,
        ...(config.replyTo ? { replyTo: config.replyTo } : {}),
      },
      { signal: AbortSignal.timeout(10000) },
    );

    if (error) {
      const message = error.message || "Resend rejected the email.";
      return { ok: false, error: message.slice(0, 500) };
    }
    if (!data?.id) {
      return { ok: false, error: "Resend did not return a message ID." };
    }
    return { ok: true, messageId: data.id };
  } catch (error) {
    const name = error instanceof Error ? error.name : "";
    if (name === "TimeoutError" || name === "AbortError") {
      return { ok: false, error: "Resend request timed out." };
    }
    return { ok: false, error: "Could not reach Resend." };
  }
}

async function deliverClaimedEmail(
  registration: GatekeeperRegistration,
  programUrl: string | null,
): Promise<GatekeeperEmailStatus> {
  if (!programUrl || !getResendConfig()) {
    await recordGatekeeperEmailNotConfigured(registration.id);
    return "not_configured";
  }

  const email = buildGatekeeperNotificationEmail(registration, programUrl);
  const result = await sendResendEmail(
    registration.email,
    email.subject,
    email.html,
    email.text,
  );

  if (result.ok) {
    await recordGatekeeperEmailAccepted(registration.id, result.messageId);
    return "accepted";
  }

  await recordGatekeeperEmailFailed(registration.id, result.error);
  return "failed";
}

/**
 * Claims and delivers one batch of assignment emails. Claiming is atomic, so
 * overlapping dashboard tabs or post-registration tasks cannot send the same
 * participant twice.
 */
export async function processGatekeeperEmailQueue({
  limit = 10,
  registrationId,
}: {
  limit?: number;
  registrationId?: string;
} = {}): Promise<GatekeeperEmailBatchResult> {
  const readiness = getGatekeeperEmailReadiness();
  if (!readiness.ready) {
    return {
      processed: 0,
      accepted: 0,
      failed: 0,
      stats: await getGatekeeperEmailStats(),
    };
  }

  const claimed = await claimGatekeeperEmailBatch({
    limit,
    registrationId,
  });

  let accepted = 0;
  let failed = 0;

  for (const registration of claimed) {
    const status = await deliverClaimedEmail(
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
    stats: await getGatekeeperEmailStats(),
  };
}

export async function resendGatekeeperEmail(
  id: string,
): Promise<GatekeeperEmailStatus> {
  const readiness = getGatekeeperEmailReadiness();
  if (!readiness.ready) return "not_configured";

  const queued = await requeueGatekeeperEmail(id);
  if (!queued) return "failed";

  const result = await processGatekeeperEmailQueue({
    limit: 1,
    registrationId: id,
  });
  if (result.accepted > 0) return "accepted";
  if (result.failed > 0) return "failed";
  return result.stats.pending > 0 ? "pending" : "failed";
}
