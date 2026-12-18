import "server-only";
import { db } from "../db/client";
import { newsletterSubscribers } from "../db/schema";

export type NewsletterSignupResult = {
  ok: true;
  alreadySubscribed: boolean;
};

/**
 * Adds a normalized email to the homepage newsletter list.
 *
 * The unique constraint makes retries idempotent: an existing address is
 * reported as `alreadySubscribed` without leaking anything beyond that.
 */
export async function subscribeToNewsletter(
  email: string,
): Promise<NewsletterSignupResult> {
  const [row] = await db
    .insert(newsletterSubscribers)
    .values({ email })
    .onConflictDoNothing({ target: newsletterSubscribers.email })
    .returning({ id: newsletterSubscribers.id });

  return { ok: true, alreadySubscribed: !row };
}
