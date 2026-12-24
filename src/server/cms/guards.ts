import "server-only";
import { redirect } from "next/navigation";
import { cmsPath } from "@/lib/cms/constants";
import { validateCmsSession } from "@/server/services/cms-sessions";
import type { CmsSessionUser } from "@/server/services/cms-sessions";
import { getCmsSession } from "./session";

export type CmsUserSession = CmsSessionUser;

/**
 * Returns the signed-in, active CMS user or null. Does not slide the session
 * window — use in Server Components/layouts and read-only checks.
 */
export async function getCurrentCmsUser(): Promise<CmsUserSession | null> {
  const session = await getCmsSession();
  if (!session.cmsSessionId) return null;
  const validated = await validateCmsSession(session.cmsSessionId);
  return validated?.user ?? null;
}

/**
 * For protected Server Component pages: returns the active CMS user or
 * redirects to login. Read-only — it never mutates or re-seals the cookie, so
 * it is safe during render (activity heartbeats and actions slide the TTL).
 */
export async function requireCmsPageUser(): Promise<CmsUserSession> {
  const user = await getCurrentCmsUser();
  if (!user) redirect(cmsPath("login"));
  return user;
}

/**
 * For Server Actions: validates the session, slides the two-hour inactivity
 * window forward and re-seals the cookie. Throws when unauthorized.
 */
export async function requireCmsUser(): Promise<CmsUserSession> {
  const session = await getCmsSession();
  if (!session.cmsSessionId) throw new Error("Unauthorized");

  const validated = await validateCmsSession(session.cmsSessionId, {
    touch: true,
  });
  if (!validated) {
    session.destroy();
    throw new Error("Unauthorized");
  }

  await session.save();
  return validated.user;
}

/** Throws unless the request is authenticated as an active CMS owner. */
export async function requireCmsOwner(): Promise<CmsUserSession> {
  const user = await requireCmsUser();
  if (user.role !== "owner") throw new Error("Forbidden");
  return user;
}
