"use server";

import { headers } from "next/headers";
import { clientIpFromHeaders } from "@/server/geo";
import { takeRateLimitToken } from "@/server/rate-limit";
import { subscribeToNewsletter } from "@/server/services/newsletter";
import { getSiteSettings } from "@/server/services/website-content";
import { newsletterSubscriberInsertSchema } from "@/server/validation";

/**
 * Public newsletter signup from the homepage.
 *
 * Intentionally NOT behind `requireAdmin()` — this is the only public writer
 * outside the Testimony product. It is guarded by a honeypot field, a short
 * human-timing check, the shared in-memory IP rate limiter and schema
 * validation derived from the Drizzle table. Only the email is persisted.
 */

export type NewsletterFormState = {
  status: "idle" | "success" | "error";
  message: string;
};

export async function subscribeToNewsletterAction(
  _prevState: NewsletterFormState,
  formData: FormData,
): Promise<NewsletterFormState> {
  const { newsletter } = await getSiteSettings();

  // Honeypot — real visitors never fill this. Bots get a plausible success.
  const website = formData.get("website");
  if (typeof website === "string" && website.trim() !== "") {
    return { status: "success", message: newsletter.successMessage };
  }

  // Timing trap — the client stamps `startedAt` when the form mounts.
  const startedAt = Number(formData.get("startedAt"));
  if (
    Number.isFinite(startedAt) &&
    startedAt > 0 &&
    Date.now() - startedAt < 1000
  ) {
    return {
      status: "error",
      message: "Please take a moment and try again.",
    };
  }

  const parsed = newsletterSubscriberInsertSchema.safeParse({
    email: typeof formData.get("email") === "string" ? formData.get("email") : "",
  });
  if (!parsed.success) {
    return {
      status: "error",
      message:
        parsed.error.issues[0]?.message ??
        "Please enter a valid email address.",
    };
  }

  const ip = clientIpFromHeaders(await headers()) ?? "unknown";
  if (!takeRateLimitToken(`newsletter:${ip}`, 20)) {
    return {
      status: "error",
      message: "Too many sign-ups from this device — please try again later.",
    };
  }

  try {
    const result = await subscribeToNewsletter(parsed.data.email);
    return {
      status: "success",
      message: result.alreadySubscribed
        ? newsletter.duplicateMessage
        : newsletter.successMessage,
    };
  } catch (error) {
    console.error("Newsletter signup failed:", error);
    return {
      status: "error",
      message: "Something went wrong on our end. Please try again in a moment.",
    };
  }
}
