"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { requireCmsUser } from "@/server/cms/guards";
import {
  createCmsUser,
  resetCmsUserPassword,
  setCmsUserActive,
} from "@/server/services/cms-users";

async function ownerGate(): Promise<
  { ok: true; userId: string } | { ok: false; error: string }
> {
  let user;
  try {
    user = await requireCmsUser();
  } catch {
    return { ok: false, error: "Your session has expired. Sign in again." };
  }
  if (user.role !== "owner") {
    return { ok: false, error: "Only an owner can manage CMS accounts." };
  }
  return { ok: true, userId: user.id };
}

export type CreateEditorResult =
  | {
      ok: true;
      message: string;
      user: {
        id: string;
        name: string;
        email: string;
        role: "owner" | "editor";
        isActive: boolean;
        lastLoginAt: string | null;
        createdAt: string;
      };
    }
  | { ok: false; message: string };

export async function createCmsEditorAction(
  formData: FormData,
): Promise<CreateEditorResult> {
  const gate = await ownerGate();
  if (!gate.ok) return { ok: false, message: gate.error };

  const parsed = z
    .object({
      name: z.string().trim().min(2, "Enter a name").max(80),
      email: z.string().trim().email("Enter a valid email"),
      password: z
        .string()
        .min(8, "Use at least 8 characters")
        .max(200, "Password is too long"),
    })
    .safeParse({
      name: formData.get("name"),
      email: formData.get("email"),
      password: formData.get("password"),
    });

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Check the account details.",
    };
  }

  const created = await createCmsUser({
    name: parsed.data.name,
    email: parsed.data.email,
    password: parsed.data.password,
    role: "editor",
  });

  if (!created.ok) return { ok: false, message: created.error };

  return {
    ok: true,
    message: `Editor account created for ${created.user.email}. Share the temporary password with them directly.`,
    user: {
      id: created.user.id,
      name: created.user.name,
      email: created.user.email,
      role: created.user.role,
      isActive: created.user.isActive,
      lastLoginAt: created.user.lastLoginAt
        ? created.user.lastLoginAt.toISOString()
        : null,
      createdAt: created.user.createdAt.toISOString(),
    },
  };
}

export type TeamActionResult = { ok: true } | { ok: false; error: string };

export async function setCmsUserActiveAction(input: {
  id: string;
  isActive: boolean;
}): Promise<TeamActionResult> {
  const gate = await ownerGate();
  if (!gate.ok) return gate;

  const parsed = z
    .object({ id: z.string().uuid(), isActive: z.boolean() })
    .safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid account." };

  if (parsed.data.id === gate.userId && !parsed.data.isActive) {
    return { ok: false, error: "You cannot disable your own account." };
  }

  const result = await setCmsUserActive(parsed.data.id, parsed.data.isActive);
  if (!result.ok) {
    return { ok: false, error: result.error ?? "Could not update the account." };
  }

  refresh();
  return { ok: true };
}

export async function resetCmsUserPasswordAction(input: {
  id: string;
  password: string;
}): Promise<TeamActionResult> {
  const gate = await ownerGate();
  if (!gate.ok) return gate;

  const parsed = z
    .object({
      id: z.string().uuid(),
      password: z
        .string()
        .min(8, "Use at least 8 characters")
        .max(200, "Password is too long"),
    })
    .safeParse(input);

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid password.",
    };
  }

  const updated = await resetCmsUserPassword(parsed.data.id, parsed.data.password);
  if (!updated) return { ok: false, error: "Account not found." };

  return { ok: true };
}
