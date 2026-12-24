import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { and, desc, eq, gt, isNull, lt, or, sql } from "drizzle-orm";
import { forumJoinUrl } from "@/lib/forum/urls";
import { db } from "../db/client";
import {
  forumLoginTokens,
  gatekeeperRegistrations,
} from "../db/schema";

const TOKEN_PATTERN = /^[A-Za-z0-9_-]{32,200}$/;
const EMAIL_PATTERN = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;

function tokenHash(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export type ForumLoginUrl = {
  url: string;
  expiresAt: Date;
};

/**
 * Creates a fresh single-use sign-in link and invalidates any older unused
 * link for the same registration. Only the SHA-256 hash is stored.
 */
export async function createForumLoginUrl(
  registrationId: string,
  ttlSeconds: number,
): Promise<ForumLoginUrl> {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + ttlSeconds * 1000);
  const now = new Date();

  await db.transaction(async (tx) => {
    // Serialise token rotation per registration so concurrent requests cannot
    // leave two active single-use links.
    await tx.execute(
      sql`select pg_advisory_xact_lock(hashtext(${registrationId}))`,
    );
    await tx
      .update(forumLoginTokens)
      .set({ consumedAt: now })
      .where(
        and(
          eq(forumLoginTokens.registrationId, registrationId),
          isNull(forumLoginTokens.consumedAt),
        ),
      );
    await tx
      .delete(forumLoginTokens)
      .where(
        and(
          eq(forumLoginTokens.registrationId, registrationId),
          or(
            lt(forumLoginTokens.expiresAt, now),
            lt(forumLoginTokens.consumedAt, new Date(now.getTime() - 86400000)),
          ),
        ),
      );
    await tx.insert(forumLoginTokens).values({
      tokenHash: tokenHash(token),
      registrationId,
      expiresAt,
    });
  });

  return { url: forumJoinUrl(token), expiresAt };
}

/** Checks that a token can still be used without consuming it (GET preview). */
export async function isForumLoginTokenValid(token: string): Promise<boolean> {
  if (!TOKEN_PATTERN.test(token)) return false;
  const now = new Date();
  const [row] = await db
    .select({ id: forumLoginTokens.id })
    .from(forumLoginTokens)
    .innerJoin(
      gatekeeperRegistrations,
      eq(forumLoginTokens.registrationId, gatekeeperRegistrations.id),
    )
    .where(
      and(
        eq(forumLoginTokens.tokenHash, tokenHash(token)),
        isNull(forumLoginTokens.consumedAt),
        gt(forumLoginTokens.expiresAt, now),
      ),
    )
    .limit(1);
  return Boolean(row);
}

/**
 * Atomically consumes a valid token. Returns the registration id or null when
 * the token is expired, already used, or its registration was deleted.
 */
export async function consumeForumLoginToken(
  token: string,
): Promise<string | null> {
  if (!TOKEN_PATTERN.test(token)) return null;
  const now = new Date();

  return db.transaction(async (tx) => {
    const [consumed] = await tx
      .update(forumLoginTokens)
      .set({ consumedAt: now })
      .where(
        and(
          eq(forumLoginTokens.tokenHash, tokenHash(token)),
          isNull(forumLoginTokens.consumedAt),
          gt(forumLoginTokens.expiresAt, now),
        ),
      )
      .returning({ registrationId: forumLoginTokens.registrationId });
    if (!consumed) return null;

    const [registration] = await tx
      .select({ id: gatekeeperRegistrations.id })
      .from(gatekeeperRegistrations)
      .where(eq(gatekeeperRegistrations.id, consumed.registrationId))
      .limit(1);
    return registration?.id ?? null;
  });
}

/** Finds the newest registration for an email, without revealing whether one exists. */
export async function findForumRegistrationIdByEmail(
  email: string,
): Promise<string | null> {
  const normalized = email.trim().toLowerCase().slice(0, 254);
  if (!EMAIL_PATTERN.test(normalized)) return null;

  const [row] = await db
    .select({ id: gatekeeperRegistrations.id })
    .from(gatekeeperRegistrations)
    .where(sql`lower(${gatekeeperRegistrations.email}) = ${normalized}`)
    .orderBy(desc(gatekeeperRegistrations.createdAt))
    .limit(1);
  return row?.id ?? null;
}
