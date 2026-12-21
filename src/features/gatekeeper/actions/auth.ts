"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  GATEKEEPER_ADMIN_ROLES,
  GATEKEEPER_BASE_PATH,
  GATEKEEPER_LOGIN_PATH,
} from "@/lib/gatekeeper/constants";
import { clientIpFromHeaders } from "@/server/geo";
import { takeRateLimitToken } from "@/server/rate-limit";
import {
  envGatekeeperEmailMatches,
  verifyEnvGatekeeperCredentials,
} from "@/server/gatekeeper/auth";
import {
  GATEKEEPER_SESSION_TTL_SECONDS,
} from "@/server/gatekeeper/constants";
import {
  getGatekeeperSession,
} from "@/server/gatekeeper/session";
import { verifyPassword } from "@/server/auth/password";
import { getSession } from "@/server/auth/session";
import { findUserByEmail } from "@/server/services/users";

export type GatekeeperLoginState = { error: string | null };

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export async function gatekeeperLogin(
  _prevState: GatekeeperLoginState,
  formData: FormData,
): Promise<GatekeeperLoginState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: "Enter a valid email and password." };
  }

  const ip = clientIpFromHeaders(await headers()) ?? "unknown";
  if (
    !takeRateLimitToken(`gatekeeper:login:${ip}`, 10, 15 * 60 * 1000) ||
    !takeRateLimitToken(
      `gatekeeper:login:${ip}:${parsed.data.email.toLowerCase()}`,
      6,
      15 * 60 * 1000,
    )
  ) {
    return {
      error: "Too many sign-in attempts. Please try again in a few minutes.",
    };
  }

  const email = parsed.data.email.toLowerCase();

  // The dedicated environment account takes precedence if its email matches.
  if (envGatekeeperEmailMatches(email)) {
    const verified = verifyEnvGatekeeperCredentials(email, parsed.data.password);
    if (!verified) {
      return { error: "Invalid email or password." };
    }

    const sorSession = await getSession();
    if (sorSession.userId) sorSession.destroy();

    const session = await getGatekeeperSession();
    session.envAdmin = {
      email: verified.email,
      name: verified.name,
      credentialVersion: verified.credentialVersion,
      expiresAt: Date.now() + GATEKEEPER_SESSION_TTL_SECONDS * 1000,
    };
    await session.save();
    redirect(GATEKEEPER_BASE_PATH);
  }

  const user = await findUserByEmail(email);
  const passwordOk = user
    ? await verifyPassword(parsed.data.password, user.passwordHash)
    : false;

  if (
    !user ||
    !passwordOk ||
    !(GATEKEEPER_ADMIN_ROLES as readonly string[]).includes(user.role)
  ) {
    return { error: "Invalid email or password." };
  }

  const envSession = await getGatekeeperSession();
  if (envSession.envAdmin) envSession.destroy();

  const session = await getSession();
  session.userId = user.id;
  await session.save();
  redirect(GATEKEEPER_BASE_PATH);
}

export async function gatekeeperLogout(): Promise<void> {
  const envSession = await getGatekeeperSession();
  if (envSession.envAdmin) envSession.destroy();

  const sorSession = await getSession();
  if (sorSession.userId) sorSession.destroy();

  redirect(GATEKEEPER_LOGIN_PATH);
}
