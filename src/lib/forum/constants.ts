export const FORUM_BASE_PATH = "/forum";

export const FORUM_SESSION_COOKIE_NAME = "dlcf_forum_session";
export const FORUM_SESSION_TTL_SECONDS = 30 * 24 * 60 * 60;

/** Links included in registration emails need time to survive delivery. */
export const FORUM_REGISTRATION_LINK_TTL_SECONDS = 24 * 60 * 60;
/** Requested from the public join form and usually clicked straight away. */
export const FORUM_REQUEST_LINK_TTL_SECONDS = 15 * 60;

export const FORUM_THREAD_PAGE_SIZE = 20;
export const FORUM_POST_PAGE_SIZE = 30;
export const FORUM_ADMIN_THREAD_PAGE_SIZE = 40;
export const FORUM_RECENT_THREAD_LIMIT = 24;

export const FORUM_MASTHEAD = {
  eyebrow: "DLCF Lugbe · Community",
  title: "Community forum",
  body: "Ask questions, share plans and encourage one another. Anyone can read; registered guests can join the conversation.",
} as const;

export const FORUM_TOPIC_NAME_MAX = 48;
export const FORUM_TOPIC_DESCRIPTION_MAX = 180;
export const FORUM_THREAD_TITLE_MAX = 120;
export const FORUM_POST_BODY_MAX = 10_000;
export const FORUM_REPORT_REASON_MAX = 500;

export const forumAuthorLabelKindValues = [
  "first_name",
  "last_name",
  "registration_number",
] as const;

export type ForumAuthorLabelKind =
  (typeof forumAuthorLabelKindValues)[number];

export const FORUM_AUTHOR_LABEL_OPTIONS: {
  value: ForumAuthorLabelKind;
  label: string;
}[] = [
  { value: "first_name", label: "First name" },
  { value: "last_name", label: "Last name" },
  { value: "registration_number", label: "Registration number" },
];

export const FORUM_AUTHOR_LABEL_HELP =
  "Your name or registration number appears next to this post only. You can choose again on every post.";

export const DEFAULT_FORUM_TOPICS = [
  {
    name: "Getting there",
    slug: "getting-there",
    description: "Travel plans, buses, directions and pick-up points.",
  },
  {
    name: "Accommodation",
    slug: "accommodation",
    description: "Rooms, roommates and what to bring for the stay.",
  },
  {
    name: "Meals",
    slug: "meals",
    description: "Food, dietary needs and meal arrangements.",
  },
  {
    name: "Questions",
    slug: "questions",
    description: "Ask the organisers and other guests about the retreat.",
  },
  {
    name: "Prayer",
    slug: "prayer",
    description: "Share requests and encourage one another in prayer.",
  },
  {
    name: "General",
    slug: "general",
    description: "Everything else worth talking about.",
  },
] as const;
