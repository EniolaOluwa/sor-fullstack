import "server-only";
import { forumSignInHtml } from "@/emails/generated/forum-sign-in";
import {
  FORUM_REGISTRATION_LINK_TTL_SECONDS,
  FORUM_REQUEST_LINK_TTL_SECONDS,
} from "@/lib/forum/constants";
import { forumNameParts } from "@/lib/forum/schema";
import { forumJoinUrl } from "@/lib/forum/urls";
import { getEmailLogoUrl, getResendConfig } from "../gatekeeper/config";
import { createForumLoginUrl } from "./forum-auth";
import {
  sendTransactionalEmail,
  type TransactionalEmailResult,
} from "./email";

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

export function isForumEmailConfigured(): boolean {
  return Boolean(getResendConfig());
}

/**
 * A fresh link for the assignment email. If token storage is unavailable,
 * the email still links to the public request page rather than failing.
 */
export async function getForumLinkForRegistrationEmail(
  registrationId: string,
): Promise<string> {
  try {
    const link = await createForumLoginUrl(
      registrationId,
      FORUM_REGISTRATION_LINK_TTL_SECONDS,
    );
    return link.url;
  } catch (error) {
    console.error("Could not create forum login token for email:", error);
    return forumJoinUrl();
  }
}

export async function sendForumSignInEmail(input: {
  registrationId: string;
  email: string;
  fullName: string;
}): Promise<TransactionalEmailResult> {
  if (!getResendConfig()) {
    return { ok: false, error: "Email delivery is not configured." };
  }

  const { url } = await createForumLoginUrl(
    input.registrationId,
    FORUM_REQUEST_LINK_TTL_SECONDS,
  );
  const firstName = forumNameParts(input.fullName).firstName;
  const subject = "Your retreat forum sign-in link";
  const preview =
    "Use this single-use link to sign in and join the retreat conversation.";
  const html = fillTemplate(forumSignInHtml, {
    title: escapeHtml(subject),
    preview: escapeHtml(preview),
    firstName: escapeHtml(firstName),
    forumUrl: escapeHtml(url),
    logoUrl: escapeHtml(getEmailLogoUrl()),
  });
  const text = [
    "DLCF LUGBE",
    "Retreat forum",
    "",
    `Hello ${firstName},`,
    "",
    "Use this single-use link to sign in and join the conversation:",
    url,
    "",
    "The link expires shortly. If you did not ask for it, you can ignore this email.",
    "",
    "This is an automated message; replies are not monitored.",
  ].join("\n");

  return sendTransactionalEmail(input.email, subject, html, text);
}
