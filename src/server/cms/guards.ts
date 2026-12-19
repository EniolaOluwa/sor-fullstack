import "server-only";
import {
  findActiveCmsUserById,
  type PublicCmsUser,
} from "@/server/services/cms-users";
import { getCmsSession } from "./session";

export type CmsUserSession = PublicCmsUser;

/** Returns the signed-in, active CMS user or null. */
export async function getCurrentCmsUser(): Promise<CmsUserSession | null> {
  const session = await getCmsSession();
  if (!session.cmsUserId) return null;
  return findActiveCmsUserById(session.cmsUserId);
}

/** Throws unless the request is authenticated as a CMS user. */
export async function requireCmsUser(): Promise<CmsUserSession> {
  const user = await getCurrentCmsUser();
  if (!user) throw new Error("Unauthorized");
  return user;
}

/** Throws unless the request is authenticated as an active CMS owner. */
export async function requireCmsOwner(): Promise<CmsUserSession> {
  const user = await requireCmsUser();
  if (user.role !== "owner") throw new Error("Forbidden");
  return user;
}
