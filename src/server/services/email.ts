import "server-only";
import { Resend } from "resend";
import { getResendConfig, type ResendConfig } from "../gatekeeper/config";

export type TransactionalEmailResult =
  | { ok: true; messageId: string }
  | { ok: false; error: string };

function formatFromAddress(config: ResendConfig): string {
  return `${config.fromName} <${config.fromEmail}>`;
}

/** Shared Resend delivery used by Gatekeeper and forum emails. */
export async function sendTransactionalEmail(
  to: string,
  subject: string,
  html: string,
  text: string,
): Promise<TransactionalEmailResult> {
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
