import "server-only";
import { getIronSession, type SessionOptions } from "iron-session";
import { cookies } from "next/headers";
import { CMS_SESSION_COOKIE_NAME } from "@/lib/cms/constants";

/**
 * Website CMS session — a separate encrypted cookie and secret from the Sound
 * of Revival / Testimony admin session. The two sessions never grant each
 * other access.
 */

export type CmsSessionData = {
  cmsUserId?: string;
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
    cookieOptions: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    },
  };
}

export async function getCmsSession() {
  return getIronSession<CmsSessionData>(await cookies(), sessionOptions());
}
