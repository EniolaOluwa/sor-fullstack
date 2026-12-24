import "server-only";
import { getIronSession, type SessionOptions } from "iron-session";
import { cookies } from "next/headers";
import {
  GATEKEEPER_SESSION_COOKIE_NAME,
  GATEKEEPER_SESSION_TTL_SECONDS,
} from "./constants";

export type GatekeeperSessionData = {
  envAdmin?: {
    email: string;
    name: string;
    credentialVersion: string;
    expiresAt: number;
  };
};

function sessionOptions(): SessionOptions {
  const password = process.env.SESSION_SECRET;
  if (!password) {
    throw new Error(
      "SESSION_SECRET is not set. Copy .env.example to .env and fill it in.",
    );
  }

  return {
    password,
    cookieName: GATEKEEPER_SESSION_COOKIE_NAME,
    ttl: GATEKEEPER_SESSION_TTL_SECONDS,
    cookieOptions: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    },
  };
}

export async function getGatekeeperSession() {
  return getIronSession<GatekeeperSessionData>(
    await cookies(),
    sessionOptions(),
  );
}
