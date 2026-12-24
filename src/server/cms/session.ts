import "server-only";
import { getIronSession, type SessionOptions } from "iron-session";
import { cookies } from "next/headers";
import {
  CMS_SESSION_COOKIE_NAME,
  CMS_SESSION_TTL_SECONDS,
} from "@/lib/cms/constants";

/**
 * Website CMS session cookie — separate from the Sound of Revival / Testimony
 * admin session. It stores only an opaque server-side session id; the
 * two-hour sliding inactivity window is enforced against `cms_sessions`.
 */

export type CmsSessionData = {
  cmsSessionId?: string;
};

function sessionOptions(): SessionOptions {
  const password = process.env.CMS_SESSION_SECRET;
  if (!password || password.length < 32) {
    throw new Error(
      "CMS_SESSION_SECRET is not set or shorter than 32 characters.",
    );
  }

  return {
    password,
    cookieName: CMS_SESSION_COOKIE_NAME,
    ttl: CMS_SESSION_TTL_SECONDS,
    cookieOptions: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: CMS_SESSION_TTL_SECONDS,
    },
  };
}

export async function getCmsSession() {
  return getIronSession<CmsSessionData>(await cookies(), sessionOptions());
}
