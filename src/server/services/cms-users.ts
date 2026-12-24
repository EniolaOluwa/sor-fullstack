import "server-only";
import { and, asc, eq, ne } from "drizzle-orm";
import { hash, compare } from "bcryptjs";
import { db } from "../db/client";
import { cmsSessions, cmsUsers, type CmsRole } from "../db/schema";

export type PublicCmsUser = {
  id: string;
  email: string;
  name: string;
  role: CmsRole;
  isActive: boolean;
  lastLoginAt: Date | null;
  createdAt: Date;
};

const publicColumns = {
  id: cmsUsers.id,
  email: cmsUsers.email,
  name: cmsUsers.name,
  role: cmsUsers.role,
  isActive: cmsUsers.isActive,
  lastLoginAt: cmsUsers.lastLoginAt,
  createdAt: cmsUsers.createdAt,
};

export function normalizeCmsEmail(email: string): string {
  return email.trim().toLowerCase();
}

export async function findActiveCmsUserById(
  id: string,
): Promise<PublicCmsUser | null> {
  const [row] = await db
    .select(publicColumns)
    .from(cmsUsers)
    .where(and(eq(cmsUsers.id, id), eq(cmsUsers.isActive, true)))
    .limit(1);

  return row ?? null;
}

export async function listCmsUsers(): Promise<PublicCmsUser[]> {
  return db
    .select(publicColumns)
    .from(cmsUsers)
    .orderBy(asc(cmsUsers.createdAt));
}

/** Verifies credentials and returns the active CMS user, recording the login. */
export async function authenticateCmsUser(
  email: string,
  password: string,
): Promise<PublicCmsUser | null> {
  const [row] = await db
    .select({ ...publicColumns, passwordHash: cmsUsers.passwordHash })
    .from(cmsUsers)
    .where(eq(cmsUsers.email, normalizeCmsEmail(email)))
    .limit(1);

  if (!row || !row.isActive) return null;

  const ok = await compare(password, row.passwordHash);
  if (!ok) return null;

  const now = new Date();
  await db
    .update(cmsUsers)
    .set({ lastLoginAt: now, updatedAt: now })
    .where(eq(cmsUsers.id, row.id));

  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    isActive: row.isActive,
    lastLoginAt: now,
    createdAt: row.createdAt,
  };
}

export async function createCmsUser(input: {
  name: string;
  email: string;
  password: string;
  role?: CmsRole;
}): Promise<{ ok: true; user: PublicCmsUser } | { ok: false; error: string }> {
  const email = normalizeCmsEmail(input.email);
  const passwordHash = await hash(input.password, 12);

  const [row] = await db
    .insert(cmsUsers)
    .values({
      name: input.name.trim(),
      email,
      passwordHash,
      role: input.role ?? "editor",
    })
    .onConflictDoNothing({ target: cmsUsers.email })
    .returning(publicColumns);

  if (!row) return { ok: false, error: "An account with that email already exists." };
  return { ok: true, user: row };
}

export async function setCmsUserActive(
  id: string,
  isActive: boolean,
): Promise<{ ok: boolean; error?: string }> {
  const [target] = await db
    .select({ id: cmsUsers.id, role: cmsUsers.role })
    .from(cmsUsers)
    .where(eq(cmsUsers.id, id))
    .limit(1);

  if (!target) return { ok: false, error: "Account not found." };

  if (!isActive && target.role === "owner") {
    const [otherOwner] = await db
      .select({ id: cmsUsers.id })
      .from(cmsUsers)
      .where(
        and(
          eq(cmsUsers.role, "owner"),
          eq(cmsUsers.isActive, true),
          ne(cmsUsers.id, id),
        ),
      )
      .limit(1);

    if (!otherOwner) {
      return { ok: false, error: "At least one active owner is required." };
    }
  }

  await db
    .update(cmsUsers)
    .set({ isActive, updatedAt: new Date() })
    .where(eq(cmsUsers.id, id));

  if (!isActive) {
    await db.delete(cmsSessions).where(eq(cmsSessions.userId, id));
  }

  return { ok: true };
}

export async function resetCmsUserPassword(
  id: string,
  newPassword: string,
  options: { revokeSessions?: boolean } = {},
): Promise<boolean> {
  const passwordHash = await hash(newPassword, 12);
  const [row] = await db
    .update(cmsUsers)
    .set({ passwordHash, updatedAt: new Date() })
    .where(eq(cmsUsers.id, id))
    .returning({ id: cmsUsers.id });

  if (row && options.revokeSessions !== false) {
    await db.delete(cmsSessions).where(eq(cmsSessions.userId, id));
  }

  return Boolean(row);
}

export async function updateOwnCmsProfile(
  id: string,
  input: { name: string },
): Promise<PublicCmsUser | null> {
  const [row] = await db
    .update(cmsUsers)
    .set({ name: input.name.trim(), updatedAt: new Date() })
    .where(eq(cmsUsers.id, id))
    .returning(publicColumns);
  return row ?? null;
}

export async function changeOwnCmsPassword(
  id: string,
  currentPassword: string,
  newPassword: string,
): Promise<{ ok: boolean; error?: string }> {
  const [row] = await db
    .select({ passwordHash: cmsUsers.passwordHash })
    .from(cmsUsers)
    .where(eq(cmsUsers.id, id))
    .limit(1);

  if (!row) return { ok: false, error: "Account not found." };

  const ok = await compare(currentPassword, row.passwordHash);
  if (!ok) return { ok: false, error: "Current password is incorrect." };

  await resetCmsUserPassword(id, newPassword, { revokeSessions: false });
  return { ok: true };
}
