"use server";

import { refresh } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { cmsPath } from "@/lib/cms/constants";
import { requireCmsUser } from "@/server/cms/guards";
import { getCmsSession } from "@/server/cms/session";
import { clientIpFromHeaders } from "@/server/geo";
import { takeRateLimitToken } from "@/server/rate-limit";
import {
  createCmsSession,
  revokeCmsSession,
  validateCmsSession,
} from "@/server/services/cms-sessions";
import {
  authenticateCmsUser,
  changeOwnCmsPassword,
  updateOwnCmsProfile,
} from "@/server/services/cms-users";

export type CmsLoginState = { error: string | null };

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export async function cmsLogin(
  _prevState: CmsLoginState,
  formData: FormData,
): Promise<CmsLoginState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: "Enter a valid email and password." };
  }

  const ip = clientIpFromHeaders(await headers()) ?? "unknown";
  if (!takeRateLimitToken(`cms:login:${ip}`, 10, 15 * 60 * 1000)) {
    return {
      error: "Too many sign-in attempts. Please try again in a few minutes.",
    };
  }

  const user = await authenticateCmsUser(
    parsed.data.email,
    parsed.data.password,
  );
  if (!user) {
    return { error: "Invalid email or password." };
  }

  const session = await getCmsSession();
  if (session.cmsSessionId) {
    await revokeCmsSession(session.cmsSessionId);
  }

  const created = await createCmsSession(user.id);
  session.cmsSessionId = created.id;
  await session.save();

  redirect(cmsPath());
}

export async function cmsLogout(): Promise<void> {
  const session = await getCmsSession();
  if (session.cmsSessionId) {
    await revokeCmsSession(session.cmsSessionId);
  }
  session.destroy();
  redirect(cmsPath("login"));
}

export type CmsHeartbeatResult =
  | { ok: true; expiresAt: string }
  | { ok: false };

/**
 * Sliding-session keep-alive called by the CMS client activity monitor and on
 * route changes. Touches `cms_sessions`, re-seals the cookie for another two
 * hours and returns the new expiry so the browser can schedule auto-logout.
 */
export async function touchCmsSessionAction(): Promise<CmsHeartbeatResult> {
  const session = await getCmsSession();
  if (!session.cmsSessionId) return { ok: false };

  const validated = await validateCmsSession(session.cmsSessionId, {
    touch: true,
  });

  if (!validated) {
    session.destroy();
    return { ok: false };
  }

  await session.save();
  return { ok: true, expiresAt: validated.expiresAt.toISOString() };
}

export type CmsFormState = {
  status: "idle" | "success" | "error";
  message: string;
};

export async function updateCmsProfileAction(
  _prevState: CmsFormState,
  formData: FormData,
): Promise<CmsFormState> {
  const user = await requireCmsUser();
  const parsed = z
    .object({ name: z.string().trim().min(2, "Enter your name").max(80) })
    .safeParse({ name: formData.get("name") });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Enter a valid name.",
    };
  }

  const updated = await updateOwnCmsProfile(user.id, { name: parsed.data.name });
  if (!updated) {
    return { status: "error", message: "Could not update your profile." };
  }

  refresh();
  return { status: "success", message: "Profile updated." };
}

export async function changeCmsPasswordAction(
  _prevState: CmsFormState,
  formData: FormData,
): Promise<CmsFormState> {
  const user = await requireCmsUser();
  const parsed = z
    .object({
      currentPassword: z.string().min(1, "Enter your current password"),
      newPassword: z
        .string()
        .min(8, "Use at least 8 characters")
        .max(200, "Password is too long"),
      confirmPassword: z.string(),
    })
    .refine((value) => value.newPassword === value.confirmPassword, {
      message: "New passwords do not match",
      path: ["confirmPassword"],
    })
    .safeParse({
      currentPassword: formData.get("currentPassword"),
      newPassword: formData.get("newPassword"),
      confirmPassword: formData.get("confirmPassword"),
    });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Check the password fields.",
    };
  }

  const result = await changeOwnCmsPassword(
    user.id,
    parsed.data.currentPassword,
    parsed.data.newPassword,
  );

  return result.ok
    ? { status: "success", message: "Password changed." }
    : { status: "error", message: result.error ?? "Could not change password." };
}
