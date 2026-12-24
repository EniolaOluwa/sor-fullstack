"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { forumTopicInputSchema } from "@/lib/forum/schema";
import { requireCmsUser } from "@/server/cms/guards";
import {
  createForumTopic,
  moveForumThreadTopic,
  moveForumTopic,
  resolveForumReport,
  setForumPostHidden,
  setForumThreadHidden,
  setForumThreadLocked,
  setForumTopicArchived,
  updateForumTopic,
  type AdminForumTopic,
  type ModerationResult,
} from "@/server/services/forum-moderation";

export type ForumModerationActionResult =
  | { ok: true; message?: string }
  | { ok: false; error: string };

async function moderatorGate(): Promise<
  | { ok: true; userId: string }
  | { ok: false; error: string }
> {
  try {
    const user = await requireCmsUser();
    return { ok: true, userId: user.id };
  } catch {
    return { ok: false, error: "Your CMS session has expired. Sign in again." };
  }
}

const idSchema = z.string().uuid();

async function finish(
  result: ModerationResult,
  message: string,
): Promise<ForumModerationActionResult> {
  if (!result.ok) return result;
  refresh();
  return { ok: true, message };
}

export async function setForumThreadLockedAction(input: {
  threadId: string;
  isLocked: boolean;
}): Promise<ForumModerationActionResult> {
  const gate = await moderatorGate();
  if (!gate.ok) return gate;
  const parsed = z
    .object({ threadId: idSchema, isLocked: z.boolean() })
    .safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid thread." };

  const result = await setForumThreadLocked(
    parsed.data.threadId,
    parsed.data.isLocked,
  );
  return finish(
    result,
    parsed.data.isLocked ? "Thread locked." : "Thread unlocked.",
  );
}

export async function setForumThreadHiddenAction(input: {
  threadId: string;
  isHidden: boolean;
}): Promise<ForumModerationActionResult> {
  const gate = await moderatorGate();
  if (!gate.ok) return gate;
  const parsed = z
    .object({ threadId: idSchema, isHidden: z.boolean() })
    .safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid thread." };

  const result = await setForumThreadHidden(
    parsed.data.threadId,
    parsed.data.isHidden,
    gate.userId,
  );
  return finish(
    result,
    parsed.data.isHidden ? "Thread hidden from the forum." : "Thread restored.",
  );
}

export async function setForumPostHiddenAction(input: {
  postId: string;
  isHidden: boolean;
}): Promise<ForumModerationActionResult> {
  const gate = await moderatorGate();
  if (!gate.ok) return gate;
  const parsed = z
    .object({ postId: idSchema, isHidden: z.boolean() })
    .safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid post." };

  const result = await setForumPostHidden(
    parsed.data.postId,
    parsed.data.isHidden,
    gate.userId,
  );
  return finish(
    result,
    parsed.data.isHidden ? "Post hidden from the forum." : "Post restored.",
  );
}

export async function moveForumThreadTopicAction(input: {
  threadId: string;
  topicId: string;
}): Promise<ForumModerationActionResult> {
  const gate = await moderatorGate();
  if (!gate.ok) return gate;
  const parsed = z
    .object({ threadId: idSchema, topicId: idSchema })
    .safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid thread or topic." };

  const result = await moveForumThreadTopic(
    parsed.data.threadId,
    parsed.data.topicId,
  );
  return finish(result, "Thread moved to the new topic.");
}

export async function resolveForumReportAction(input: {
  reportId: string;
}): Promise<ForumModerationActionResult> {
  const gate = await moderatorGate();
  if (!gate.ok) return gate;
  const parsed = z.object({ reportId: idSchema }).safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid report." };

  const result = await resolveForumReport(parsed.data.reportId, gate.userId);
  return finish(result, "Report marked as resolved.");
}

export async function createForumTopicAction(input: {
  name: string;
  description: string;
}): Promise<
  | { ok: true; message: string; topic: AdminForumTopic }
  | { ok: false; error: string }
> {
  const gate = await moderatorGate();
  if (!gate.ok) return gate;
  const parsed = forumTopicInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Check the topic details.",
    };
  }

  const result = await createForumTopic(parsed.data);
  if (!result.ok) return result;
  refresh();
  return {
    ok: true,
    message: `Topic “${result.topic.name}” created.`,
    topic: result.topic,
  };
}

export async function updateForumTopicAction(input: {
  topicId: string;
  name: string;
  description: string;
}): Promise<ForumModerationActionResult> {
  const gate = await moderatorGate();
  if (!gate.ok) return gate;
  const parsed = z
    .object({
      topicId: idSchema,
      name: forumTopicInputSchema.shape.name,
      description: forumTopicInputSchema.shape.description,
    })
    .safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Check the topic details.",
    };
  }

  const result = await updateForumTopic(parsed.data.topicId, {
    name: parsed.data.name,
    description: parsed.data.description,
  });
  return finish(result, "Topic saved.");
}

export async function setForumTopicArchivedAction(input: {
  topicId: string;
  isArchived: boolean;
}): Promise<ForumModerationActionResult> {
  const gate = await moderatorGate();
  if (!gate.ok) return gate;
  const parsed = z
    .object({ topicId: idSchema, isArchived: z.boolean() })
    .safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid topic." };

  const result = await setForumTopicArchived(
    parsed.data.topicId,
    parsed.data.isArchived,
  );
  return finish(
    result,
    parsed.data.isArchived ? "Topic archived." : "Topic restored.",
  );
}

export async function moveForumTopicAction(input: {
  topicId: string;
  direction: "up" | "down";
}): Promise<ForumModerationActionResult> {
  const gate = await moderatorGate();
  if (!gate.ok) return gate;
  const parsed = z
    .object({ topicId: idSchema, direction: z.enum(["up", "down"]) })
    .safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid topic." };

  const result = await moveForumTopic(
    parsed.data.topicId,
    parsed.data.direction,
  );
  return finish(result, "Topic order updated.");
}
