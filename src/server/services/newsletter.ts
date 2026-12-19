import "server-only";
import { desc, eq } from "drizzle-orm";
import { db } from "../db/client";
import { newsletterSubscribers } from "../db/schema";

export type NewsletterSignupResult = {
  ok: true;
  alreadySubscribed: boolean;
};

export type NewsletterSubscriberRecord = {
  id: string;
  email: string;
  createdAt: string;
};

export async function listNewsletterSubscribers(): Promise<
  NewsletterSubscriberRecord[]
> {
  const rows = await db
    .select({
      id: newsletterSubscribers.id,
      email: newsletterSubscribers.email,
      createdAt: newsletterSubscribers.createdAt,
    })
    .from(newsletterSubscribers)
    .orderBy(desc(newsletterSubscribers.createdAt));

  return rows.map((row) => ({
    ...row,
    createdAt: row.createdAt.toISOString(),
  }));
}

export async function deleteNewsletterSubscriber(id: string): Promise<boolean> {
  const [row] = await db
    .delete(newsletterSubscribers)
    .where(eq(newsletterSubscribers.id, id))
    .returning({ id: newsletterSubscribers.id });
  return Boolean(row);
}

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
