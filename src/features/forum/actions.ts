"use server";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { z } from "zod";
import {
  forumPostEditInputSchema,
  forumReplyInputSchema,
  forumReportInputSchema,
  forumThreadInputSchema,
  forumThreadTitleInputSchema,
} from "@/lib/forum/schema";
import { forumThreadPath } from "@/lib/forum/urls";
import { clientIpFromHeaders } from "@/server/geo";
import { takeRateLimitToken } from "@/server/rate-limit";
import {
  consumeForumLoginToken,
  findForumRegistrationIdByEmail,
} from "@/server/services/forum-auth";
import {
  sendForumSignInEmail,
  isForumEmailConfigured,
} from "@/server/services/forum-email";
import {
  createForumReply,
  createForumThread,
  deleteForumPost,
  deleteForumThread,
  reportForumContent,
  updateForumPost,
  updateForumThreadTitle,
} from "@/server/services/forum";
import { getGatekeeperRegistrationById } from "@/server/services/gatekeeper";
import { getForumViewer, signInForum, signOutForum } from "@/server/forum/viewer";

export type ForumFormState = {
  status: "idle" | "success" | "error";
  message: string;
};

function formString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function emailRateKey(email: string): string {
  return createHash("sha256").update(email.trim().toLowerCase()).digest("hex");
}

async function requestIp(): Promise<string> {
  return clientIpFromHeaders(await headers()) ?? "unknown";
}

async function currentViewer() {
  return getForumViewer();
}

export async function requestForumLoginLinkAction(
  _prevState: ForumFormState,
  formData: FormData,
): Promise<ForumFormState> {
  if (formString(formData, "website").trim() !== "") {
    return {
      status: "success",
      message:
        "If that email belongs to a retreat registration, a sign-in link is on its way.",
    };
  }

  const parsed = z
    .object({
      email: z
        .string()
        .trim()
        .toLowerCase()
        .max(254)
        .pipe(z.email("Enter a valid email address.")),
    })
    .safeParse({ email: formString(formData, "email") });
  if (!parsed.success) {
    return {
      status: "error",
      message:
        parsed.error.issues[0]?.message ?? "Enter a valid email address.",
    };
  }

  const ip = await requestIp();
  if (
    !takeRateLimitToken(`forum:link:ip:${ip}`, 10, 60 * 60 * 1000) ||
    !takeRateLimitToken(
      `forum:link:email:${emailRateKey(parsed.data.email)}`,
      3,
      15 * 60 * 1000,
    )
  ) {
    return {
      status: "error",
      message: "Too many requests. Please wait a little and try again.",
    };
  }

  if (!isForumEmailConfigured()) {
    return {
      status: "error",
      message:
        "Email sign-in is not available right now. Please try again later.",
    };
  }

  const genericSuccess: ForumFormState = {
    status: "success",
    message:
      "If that email belongs to a retreat registration, a sign-in link is on its way. Check your inbox and spam folder.",
  };

  try {
    const registrationId = await findForumRegistrationIdByEmail(
      parsed.data.email,
    );
    if (!registrationId) return genericSuccess;

    const registration = await currentRegistrationIdentity(registrationId);
    if (!registration) return genericSuccess;

    const result = await sendForumSignInEmail({
      registrationId,
      email: registration.email,
      fullName: registration.fullName,
    });
    if (!result.ok) {
      console.error("Forum sign-in email failed:", result.error);
    }
  } catch (error) {
    console.error("Forum sign-in request failed:", error);
  }

  return genericSuccess;
}

async function currentRegistrationIdentity(registrationId: string): Promise<{
  email: string;
  fullName: string;
} | null> {
  const registration = await getGatekeeperRegistrationById(registrationId);
  if (!registration) return null;
  return { email: registration.email, fullName: registration.fullName };
}

export async function confirmForumJoinAction(
  _prevState: ForumFormState,
  formData: FormData,
): Promise<ForumFormState> {
  const token = formString(formData, "token");
  if (!token) return { status: "error", message: "This sign-in link is incomplete." };

  const registrationId = await consumeForumLoginToken(token);
  if (!registrationId) {
    return {
      status: "error",
      message:
        "This sign-in link has expired or was already used. Request a new one below.",
    };
  }

  await signInForum(registrationId);
  redirect("/forum");
}

export async function signOutForumAction(): Promise<void> {
  await signOutForum();
  redirect("/forum");
}

async function consumeWriteLimit(
  registrationId: string,
  key: string,
  limit: number,
  windowMs: number,
): Promise<boolean> {
  return takeRateLimitToken(`forum:${key}:${registrationId}`, limit, windowMs);
}

export async function createForumThreadAction(
  _prevState: ForumFormState,
  formData: FormData,
): Promise<ForumFormState> {
  const viewer = await currentViewer();
  if (!viewer) {
    return {
      status: "error",
      message: "Sign in with your registration email before starting a thread.",
    };
  }

  const parsed = forumThreadInputSchema.safeParse({
    topicId: formString(formData, "topicId"),
    title: formString(formData, "title"),
    body: formString(formData, "body"),
    authorLabelKind: formString(formData, "authorLabelKind"),
  });
  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Check the thread details.",
    };
  }

  if (!(await consumeWriteLimit(viewer.registrationId, "thread", 8, 10 * 60 * 1000))) {
    return {
      status: "error",
      message: "You have started several threads recently. Please wait a little.",
    };
  }

  const result = await createForumThread({
    registrationId: viewer.registrationId,
    ...parsed.data,
  });
  if (!result.ok) return { status: "error", message: result.error };
  redirect(forumThreadPath(result.value.threadId));
}

export async function createForumReplyAction(
  _prevState: ForumFormState,
  formData: FormData,
): Promise<ForumFormState> {
  const viewer = await currentViewer();
  if (!viewer) {
    return {
      status: "error",
      message: "Sign in with your registration email before replying.",
    };
  }

  const parsed = forumReplyInputSchema.safeParse({
    threadId: formString(formData, "threadId"),
    body: formString(formData, "body"),
    authorLabelKind: formString(formData, "authorLabelKind"),
  });
  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Write a reply before posting.",
    };
  }

  if (!(await consumeWriteLimit(viewer.registrationId, "post", 25, 10 * 60 * 1000))) {
    return {
      status: "error",
      message: "You have posted a lot recently. Please wait a little and try again.",
    };
  }

  const result = await createForumReply({
    registrationId: viewer.registrationId,
    ...parsed.data,
  });
  if (!result.ok) return { status: "error", message: result.error };
  refresh();
  return { status: "success", message: "Reply posted." };
}

export async function updateForumPostAction(
  _prevState: ForumFormState,
  formData: FormData,
): Promise<ForumFormState> {
  const viewer = await currentViewer();
  if (!viewer) {
    return { status: "error", message: "Your forum session has ended. Sign in again." };
  }

  const parsed = forumPostEditInputSchema.safeParse({
    postId: formString(formData, "postId"),
    body: formString(formData, "body"),
    authorLabelKind: formString(formData, "authorLabelKind"),
  });
  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Check the post details.",
    };
  }

  const result = await updateForumPost({
    registrationId: viewer.registrationId,
    ...parsed.data,
  });
  if (!result.ok) return { status: "error", message: result.error };
  refresh();
  return { status: "success", message: "Post updated." };
}

export async function deleteForumPostAction(
  _prevState: ForumFormState,
  formData: FormData,
): Promise<ForumFormState> {
  const viewer = await currentViewer();
  if (!viewer) {
    return { status: "error", message: "Your forum session has ended. Sign in again." };
  }

  const parsed = z
    .object({ postId: z.string().uuid("Invalid post.") })
    .safeParse({ postId: formString(formData, "postId") });
  if (!parsed.success) return { status: "error", message: "Invalid post." };

  const result = await deleteForumPost({
    registrationId: viewer.registrationId,
    postId: parsed.data.postId,
  });
  if (!result.ok) return { status: "error", message: result.error };
  refresh();
  return { status: "success", message: "Post deleted." };
}

export async function updateForumThreadTitleAction(
  _prevState: ForumFormState,
  formData: FormData,
): Promise<ForumFormState> {
  const viewer = await currentViewer();
  if (!viewer) {
    return { status: "error", message: "Your forum session has ended. Sign in again." };
  }

  const parsed = forumThreadTitleInputSchema.safeParse({
    threadId: formString(formData, "threadId"),
    title: formString(formData, "title"),
  });
  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Check the title.",
    };
  }

  const result = await updateForumThreadTitle({
    registrationId: viewer.registrationId,
    ...parsed.data,
  });
  if (!result.ok) return { status: "error", message: result.error };
  refresh();
  return { status: "success", message: "Title updated." };
}

export async function deleteForumThreadAction(
  _prevState: ForumFormState,
  formData: FormData,
): Promise<ForumFormState> {
  const viewer = await currentViewer();
  if (!viewer) {
    return { status: "error", message: "Your forum session has ended. Sign in again." };
  }

  const parsed = z
    .object({ threadId: z.string().uuid("Invalid thread.") })
    .safeParse({ threadId: formString(formData, "threadId") });
  if (!parsed.success) return { status: "error", message: "Invalid thread." };

  const result = await deleteForumThread({
    registrationId: viewer.registrationId,
    threadId: parsed.data.threadId,
  });
  if (!result.ok) return { status: "error", message: result.error };
  redirect("/forum");
}

export async function reportForumContentAction(
  _prevState: ForumFormState,
  formData: FormData,
): Promise<ForumFormState> {
  const viewer = await currentViewer();
  if (!viewer) {
    return { status: "error", message: "Sign in before reporting a post." };
  }
  if (!(await consumeWriteLimit(viewer.registrationId, "report", 10, 60 * 60 * 1000))) {
    return { status: "error", message: "Too many reports. Please wait a little." };
  }

  const parsed = forumReportInputSchema.safeParse({
    threadId: formString(formData, "threadId") || undefined,
    postId: formString(formData, "postId") || undefined,
    reason: formString(formData, "reason"),
  });
  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Tell moderators what is wrong.",
    };
  }

  const result = await reportForumContent({
    reporterRegistrationId: viewer.registrationId,
    ...parsed.data,
  });
  if (!result.ok) return { status: "error", message: result.error };
  return {
    status: "success",
    message: "Report sent to the moderators. Thank you.",
  };
}
