import "server-only";
import { createHash } from "node:crypto";
import { getIronSession, type SessionOptions } from "iron-session";
import { cookies } from "next/headers";
import {
  FORUM_SESSION_COOKIE_NAME,
  FORUM_SESSION_TTL_SECONDS,
} from "@/lib/forum/constants";

export type ForumSessionData = {
  registrationId?: string;
};

/**
 * The forum has its own encrypted cookie. An optional FORUM_SESSION_SECRET
 * isolates the key; without one a forum-specific key is derived from the
 * existing SESSION_SECRET so no extra deployment variable is required.
 */
function sessionPassword(): string {
  const dedicated = process.env.FORUM_SESSION_SECRET?.trim();
  if (dedicated && dedicated.length >= 32) return dedicated;

  const base = process.env.SESSION_SECRET;
  if (!base) {
    throw new Error(
      "SESSION_SECRET is not set. Copy .env.example to .env and fill it in.",
    );
  }
  return createHash("sha256")
    .update(`dlcf-forum-session:${base}`)
    .digest("base64url");
}

function sessionOptions(): SessionOptions {
  return {
    password: sessionPassword(),
    cookieName: FORUM_SESSION_COOKIE_NAME,
    ttl: FORUM_SESSION_TTL_SECONDS,
    cookieOptions: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: FORUM_SESSION_TTL_SECONDS,
    },
  };
}

export async function getForumSession() {
  return getIronSession<ForumSessionData>(
    await cookies(),
    sessionOptions(),
  );
}
