import "server-only";
import { eq, lt } from "drizzle-orm";
import { CMS_SESSION_TTL_SECONDS } from "@/lib/cms/constants";
import { db } from "../db/client";
import { cmsSessions, cmsUsers, type CmsRole } from "../db/schema";

export type CmsSessionUser = {
  id: string;
  email: string;
  name: string;
  role: CmsRole;
  isActive: boolean;
  lastLoginAt: Date | null;
  createdAt: Date;
};

export type ValidatedCmsSession = {
  sessionId: string;
  user: CmsSessionUser;
  lastActivityAt: Date;
  expiresAt: Date;
};

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function expiresIn(now: Date): Date {
  return new Date(now.getTime() + CMS_SESSION_TTL_SECONDS * 1000);
}

/**
 * Creates a server-side CMS session. The cookie only carries this row's id, so
 * inactivity (2 hours) and revocation are enforced authoritatively in Postgres.
 */
export async function createCmsSession(
  userId: string,
): Promise<{ id: string; expiresAt: Date }> {
  const now = new Date();
  await db.delete(cmsSessions).where(lt(cmsSessions.expiresAt, now));

  const [row] = await db
    .insert(cmsSessions)
    .values({
      userId,
      lastActivityAt: now,
      expiresAt: expiresIn(now),
      createdAt: now,
    })
    .returning({ id: cmsSessions.id, expiresAt: cmsSessions.expiresAt });

  return row;
}

/**
 * Validates a CMS session and, when `touch` is true (Server Actions only),
 * slides the two-hour inactivity window forward. Read-only renders pass
 * `touch: false`; the browser keep-alive action records activity.
 */
export async function validateCmsSession(
  sessionId: string,
  options: { touch?: boolean } = {},
): Promise<ValidatedCmsSession | null> {
  if (!UUID_PATTERN.test(sessionId)) return null;

  const [row] = await db
    .select({
      sessionId: cmsSessions.id,
      lastActivityAt: cmsSessions.lastActivityAt,
      expiresAt: cmsSessions.expiresAt,
      userId: cmsUsers.id,
      email: cmsUsers.email,
      name: cmsUsers.name,
      role: cmsUsers.role,
      isActive: cmsUsers.isActive,
      lastLoginAt: cmsUsers.lastLoginAt,
      createdAt: cmsUsers.createdAt,
    })
    .from(cmsSessions)
    .innerJoin(cmsUsers, eq(cmsSessions.userId, cmsUsers.id))
    .where(eq(cmsSessions.id, sessionId))
    .limit(1);

  if (!row) return null;

  const now = new Date();
  if (!row.isActive || row.expiresAt.getTime() <= now.getTime()) {
    return null;
  }

  let lastActivityAt = row.lastActivityAt;
  let expiresAt = row.expiresAt;

  if (options.touch) {
    const nextExpiry = expiresIn(now);
    await db
      .update(cmsSessions)
      .set({ lastActivityAt: now, expiresAt: nextExpiry })
      .where(eq(cmsSessions.id, sessionId));
    lastActivityAt = now;
    expiresAt = nextExpiry;
  }

  return {
    sessionId: row.sessionId,
    lastActivityAt,
    expiresAt,
    user: {
      id: row.userId,
      email: row.email,
      name: row.name,
      role: row.role,
      isActive: row.isActive,
      lastLoginAt: row.lastLoginAt,
      createdAt: row.createdAt,
    },
  };
}

export async function revokeCmsSession(sessionId: string): Promise<void> {
  if (!UUID_PATTERN.test(sessionId)) return;
  await db.delete(cmsSessions).where(eq(cmsSessions.id, sessionId));
}

export async function revokeCmsUserSessions(userId: string): Promise<void> {
  await db.delete(cmsSessions).where(eq(cmsSessions.userId, userId));
}
