import { z } from "zod";
import {
  FORUM_POST_BODY_MAX,
  FORUM_REPORT_REASON_MAX,
  FORUM_THREAD_TITLE_MAX,
  FORUM_TOPIC_DESCRIPTION_MAX,
  FORUM_TOPIC_NAME_MAX,
  forumAuthorLabelKindValues,
  type ForumAuthorLabelKind,
} from "./constants";

const uuid = z.string().uuid("Invalid reference.");

export const forumThreadInputSchema = z.object({
  topicId: uuid,
  title: z
    .string()
    .trim()
    .min(5, "Give the thread a title of at least 5 characters.")
    .max(FORUM_THREAD_TITLE_MAX, "Keep the title under 120 characters."),
  body: z
    .string()
    .trim()
    .min(2, "Write a short message before posting.")
    .max(FORUM_POST_BODY_MAX, "Keep the message under 10,000 characters."),
  authorLabelKind: z.enum(forumAuthorLabelKindValues),
});

export const forumReplyInputSchema = z.object({
  threadId: uuid,
  body: z
    .string()
    .trim()
    .min(2, "Write a short reply before posting.")
    .max(FORUM_POST_BODY_MAX, "Keep the reply under 10,000 characters."),
  authorLabelKind: z.enum(forumAuthorLabelKindValues),
});

export const forumPostEditInputSchema = z.object({
  postId: uuid,
  body: z
    .string()
    .trim()
    .min(2, "Write a short message before saving.")
    .max(FORUM_POST_BODY_MAX, "Keep the message under 10,000 characters."),
  authorLabelKind: z.enum(forumAuthorLabelKindValues),
});

export const forumThreadTitleInputSchema = z.object({
  threadId: uuid,
  title: z
    .string()
    .trim()
    .min(5, "Give the thread a title of at least 5 characters.")
    .max(FORUM_THREAD_TITLE_MAX, "Keep the title under 120 characters."),
});

export const forumReportInputSchema = z
  .object({
    threadId: uuid.optional(),
    postId: uuid.optional(),
    reason: z
      .string()
      .trim()
      .min(3, "Tell the moderators what is wrong.")
      .max(FORUM_REPORT_REASON_MAX, "Keep the report under 500 characters."),
  })
  .refine((value) => Boolean(value.threadId || value.postId), {
    message: "Choose something to report.",
  });

export const forumTopicInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter a topic name.")
    .max(FORUM_TOPIC_NAME_MAX, "Keep the topic name under 48 characters."),
  description: z
    .string()
    .trim()
    .max(
      FORUM_TOPIC_DESCRIPTION_MAX,
      "Keep the description under 180 characters.",
    ),
});

export function forumNameParts(fullName: string): {
  firstName: string;
  lastName: string;
} {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  const first = parts[0] ?? "Guest";
  const last = parts.length > 1 ? parts[parts.length - 1] : first;
  return { firstName: first, lastName: last };
}

export function forumAuthorLabel(
  kind: ForumAuthorLabelKind,
  identity: { fullName: string; registrationNumber: string },
): string {
  if (kind === "registration_number") return identity.registrationNumber;
  const { firstName, lastName } = forumNameParts(identity.fullName);
  return kind === "last_name" ? lastName : firstName;
}
