import "server-only";
import {
  and,
  asc,
  count,
  desc,
  eq,
  isNull,
  sql,
} from "drizzle-orm";
import {
  FORUM_POST_PAGE_SIZE,
  FORUM_RECENT_THREAD_LIMIT,
  FORUM_THREAD_PAGE_SIZE,
  type ForumAuthorLabelKind,
} from "@/lib/forum/constants";

export type { ForumAuthorLabelKind };
import {
  forumAuthorLabel,
} from "@/lib/forum/schema";
import { db } from "../db/client";
import {
  forumPosts,
  forumReports,
  forumThreads,
  forumTopics,
  gatekeeperRegistrations,
} from "../db/schema";

export type ForumTopicSummary = {
  id: string;
  name: string;
  slug: string;
  description: string;
  threadCount: number;
  lastActivityAt: string | null;
};

export type ForumTopicRecord = {
  id: string;
  name: string;
  slug: string;
  description: string;
  isArchived: boolean;
};

export type ForumFeedSort = "active" | "latest";

export type ForumThreadListItem = {
  id: string;
  title: string;
  excerpt: string | null;
  authorLabel: string;
  topicName: string;
  topicSlug: string;
  replyCount: number;
  isLocked: boolean;
  createdAt: string;
  lastActivityAt: string;
};

export type ForumPostView = {
  id: string;
  authorLabel: string;
  authorLabelKind: ForumAuthorLabelKind;
  body: string;
  isOpening: boolean;
  state: "visible" | "hidden" | "deleted";
  editedAt: string | null;
  createdAt: string;
  canEdit: boolean;
  canDelete: boolean;
  canReport: boolean;
};

export type ForumThreadDetail = {
  id: string;
  title: string;
  authorLabel: string;
  topicId: string;
  topicName: string;
  topicSlug: string;
  isLocked: boolean;
  createdAt: string;
  canEditTitle: boolean;
  canDelete: boolean;
  canPost: boolean;
  signedIn: boolean;
  openingPost: ForumPostView | null;
  posts: ForumPostView[];
  page: number;
  pageCount: number;
  totalReplies: number;
};

export type ForumMutationResult<T = undefined> =
  | ({ ok: true } & (T extends undefined ? { value?: never } : { value: T }))
  | { ok: false; error: string };

function iso(value: Date | null): string | null {
  return value ? value.toISOString() : null;
}

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function safePage(page: number): number {
  return Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
}

function replyCountExpression() {
  return sql<number>`(
    select count(*)::int
    from forum_posts fp
    where fp.thread_id = ${forumThreads.id}
      and fp.is_opening = false
      and fp.is_hidden = false
      and fp.deleted_at is null
  )`.mapWith(Number);
}

function threadExcerptExpression() {
  return sql<string | null>`(
    select left(fp.body, 240)
    from forum_posts fp
    where fp.thread_id = ${forumThreads.id}
      and fp.is_opening = true
      and fp.is_hidden = false
      and fp.deleted_at is null
    limit 1
  )`;
}

function cleanExcerpt(value: string | null): string | null {
  if (!value) return null;
  const cleaned = value.replace(/\s+/g, " ").trim();
  return cleaned || null;
}

const visibleThreadCondition = and(
  eq(forumThreads.isHidden, false),
  isNull(forumThreads.authorDeletedAt),
);

/** Active topics with visible thread counts and latest activity. */
export async function listForumTopicsWithActivity(): Promise<
  ForumTopicSummary[]
> {
  const rows = await db
    .select({
      id: forumTopics.id,
      name: forumTopics.name,
      slug: forumTopics.slug,
      description: forumTopics.description,
      position: forumTopics.position,
      threadCount: sql<number>`count(${forumThreads.id}) filter (
        where ${forumThreads.isHidden} = false
          and ${forumThreads.authorDeletedAt} is null
      )`.mapWith(Number),
      lastActivityAt: sql<Date | null>`max(${forumThreads.lastActivityAt}) filter (
        where ${forumThreads.isHidden} = false
          and ${forumThreads.authorDeletedAt} is null
      )`,
    })
    .from(forumTopics)
    .leftJoin(forumThreads, eq(forumThreads.topicId, forumTopics.id))
    .where(eq(forumTopics.isArchived, false))
    .groupBy(forumTopics.id)
    .orderBy(asc(forumTopics.position), asc(forumTopics.name));

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    threadCount: row.threadCount,
    lastActivityAt: row.lastActivityAt
      ? new Date(row.lastActivityAt).toISOString()
      : null,
  }));
}

export async function listActiveForumTopics(): Promise<ForumTopicRecord[]> {
  const rows = await db
    .select({
      id: forumTopics.id,
      name: forumTopics.name,
      slug: forumTopics.slug,
      description: forumTopics.description,
      isArchived: forumTopics.isArchived,
    })
    .from(forumTopics)
    .where(eq(forumTopics.isArchived, false))
    .orderBy(asc(forumTopics.position), asc(forumTopics.name));
  return rows;
}

export async function getForumTopicBySlug(
  slug: string,
): Promise<ForumTopicRecord | null> {
  if (!slug || slug.length > 100) return null;
  const [row] = await db
    .select({
      id: forumTopics.id,
      name: forumTopics.name,
      slug: forumTopics.slug,
      description: forumTopics.description,
      isArchived: forumTopics.isArchived,
    })
    .from(forumTopics)
    .where(eq(forumTopics.slug, slug))
    .limit(1);
  return row ?? null;
}

export async function listRecentForumThreads(
  limit = FORUM_RECENT_THREAD_LIMIT,
  sort: ForumFeedSort = "active",
): Promise<ForumThreadListItem[]> {
  const rows = await db
    .select({
      id: forumThreads.id,
      title: forumThreads.title,
      excerpt: threadExcerptExpression(),
      authorLabel: forumThreads.authorLabel,
      topicName: forumTopics.name,
      topicSlug: forumTopics.slug,
      isLocked: forumThreads.isLocked,
      createdAt: forumThreads.createdAt,
      lastActivityAt: forumThreads.lastActivityAt,
      replyCount: replyCountExpression(),
    })
    .from(forumThreads)
    .innerJoin(forumTopics, eq(forumThreads.topicId, forumTopics.id))
    .where(
      and(
        eq(forumThreads.isHidden, false),
        isNull(forumThreads.authorDeletedAt),
        eq(forumTopics.isArchived, false),
      ),
    )
    .orderBy(
      ...(sort === "latest"
        ? [desc(forumThreads.createdAt), desc(forumThreads.id)]
        : [desc(forumThreads.lastActivityAt), desc(forumThreads.createdAt)]),
    )
    .limit(Math.min(Math.max(limit, 1), 40));

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    excerpt: cleanExcerpt(row.excerpt),
    authorLabel: row.authorLabel,
    topicName: row.topicName,
    topicSlug: row.topicSlug,
    replyCount: row.replyCount,
    isLocked: row.isLocked,
    createdAt: row.createdAt.toISOString(),
    lastActivityAt: row.lastActivityAt.toISOString(),
  }));
}

export async function listForumThreadsByTopic(
  topicId: string,
  page = 1,
  sort: ForumFeedSort = "active",
): Promise<{
  threads: ForumThreadListItem[];
  page: number;
  pageCount: number;
  total: number;
}> {
  const requestedPage = safePage(page);
  const where = and(
    eq(forumThreads.topicId, topicId),
    eq(forumThreads.isHidden, false),
    isNull(forumThreads.authorDeletedAt),
  );

  const [totalRow] = await db
    .select({ total: count() })
    .from(forumThreads)
    .where(where);
  const total = Number(totalRow?.total ?? 0);
  const pageCount = Math.max(1, Math.ceil(total / FORUM_THREAD_PAGE_SIZE));
  const currentPage = Math.min(requestedPage, pageCount);

  const rows = await db
    .select({
      id: forumThreads.id,
      title: forumThreads.title,
      excerpt: threadExcerptExpression(),
      authorLabel: forumThreads.authorLabel,
      topicName: forumTopics.name,
      topicSlug: forumTopics.slug,
      isLocked: forumThreads.isLocked,
      createdAt: forumThreads.createdAt,
      lastActivityAt: forumThreads.lastActivityAt,
      replyCount: replyCountExpression(),
    })
    .from(forumThreads)
    .innerJoin(forumTopics, eq(forumThreads.topicId, forumTopics.id))
    .where(where)
    .orderBy(
      ...(sort === "latest"
        ? [desc(forumThreads.createdAt), desc(forumThreads.id)]
        : [desc(forumThreads.lastActivityAt), desc(forumThreads.createdAt)]),
    )
    .limit(FORUM_THREAD_PAGE_SIZE)
    .offset((currentPage - 1) * FORUM_THREAD_PAGE_SIZE);

  return {
    threads: rows.map((row) => ({
      id: row.id,
      title: row.title,
      excerpt: cleanExcerpt(row.excerpt),
      authorLabel: row.authorLabel,
      topicName: row.topicName,
      topicSlug: row.topicSlug,
      replyCount: row.replyCount,
      isLocked: row.isLocked,
      createdAt: row.createdAt.toISOString(),
      lastActivityAt: row.lastActivityAt.toISOString(),
    })),
    page: currentPage,
    pageCount,
    total,
  };
}

type DetailPostRow = {
  id: string;
  authorLabel: string;
  authorLabelKind: ForumAuthorLabelKind;
  authorRegistrationId: string | null;
  body: string;
  isOpening: boolean;
  isHidden: boolean;
  editedAt: Date | null;
  deletedAt: Date | null;
  createdAt: Date;
};

function buildForumPostView(
  post: DetailPostRow,
  viewerId: string | null,
  threadLocked: boolean,
): ForumPostView {
  const isOwn = Boolean(viewerId && post.authorRegistrationId === viewerId);
  const state =
    post.deletedAt !== null
      ? ("deleted" as const)
      : post.isHidden
        ? ("hidden" as const)
        : ("visible" as const);
  const visible = state === "visible";
  const canModifyOwn = Boolean(
    isOwn && visible && viewerId && !threadLocked,
  );

  return {
    id: post.id,
    authorLabel: post.authorLabel,
    authorLabelKind: post.authorLabelKind,
    body: visible ? post.body : "",
    isOpening: post.isOpening,
    state,
    editedAt: iso(post.editedAt),
    createdAt: post.createdAt.toISOString(),
    canEdit: canModifyOwn,
    canDelete: canModifyOwn,
    canReport: Boolean(viewerId && visible && !isOwn),
  };
}

export async function getForumThreadDetail(
  threadId: string,
  viewerRegistrationId: string | null,
  page = 1,
): Promise<ForumThreadDetail | null> {
  if (!UUID_PATTERN.test(threadId)) return null;
  const [thread] = await db
    .select({
      id: forumThreads.id,
      title: forumThreads.title,
      authorLabel: forumThreads.authorLabel,
      authorRegistrationId: forumThreads.authorRegistrationId,
      topicId: forumThreads.topicId,
      topicName: forumTopics.name,
      topicSlug: forumTopics.slug,
      isLocked: forumThreads.isLocked,
      createdAt: forumThreads.createdAt,
    })
    .from(forumThreads)
    .innerJoin(forumTopics, eq(forumThreads.topicId, forumTopics.id))
    .where(
      and(
        eq(forumThreads.id, threadId),
        visibleThreadCondition,
      ),
    )
    .limit(1);
  if (!thread) return null;

  const postColumns = {
    id: forumPosts.id,
    authorLabel: forumPosts.authorLabel,
    authorLabelKind: forumPosts.authorLabelKind,
    authorRegistrationId: forumPosts.authorRegistrationId,
    body: forumPosts.body,
    isOpening: forumPosts.isOpening,
    isHidden: forumPosts.isHidden,
    editedAt: forumPosts.editedAt,
    deletedAt: forumPosts.deletedAt,
    createdAt: forumPosts.createdAt,
  };

  const requestedPage = safePage(page);
  const [openingRow] = await db
    .select(postColumns)
    .from(forumPosts)
    .where(
      and(
        eq(forumPosts.threadId, threadId),
        eq(forumPosts.isOpening, true),
      ),
    )
    .limit(1);
  const [totalRow] = await db
    .select({ total: count() })
    .from(forumPosts)
    .where(
      and(
        eq(forumPosts.threadId, threadId),
        eq(forumPosts.isOpening, false),
      ),
    );
  const totalReplies = Number(totalRow?.total ?? 0);
  const pageCount = Math.max(1, Math.ceil(totalReplies / FORUM_POST_PAGE_SIZE));
  const currentPage = Math.min(requestedPage, pageCount);

  const rows = await db
    .select(postColumns)
    .from(forumPosts)
    .where(
      and(
        eq(forumPosts.threadId, threadId),
        eq(forumPosts.isOpening, false),
      ),
    )
    .orderBy(asc(forumPosts.createdAt), asc(forumPosts.id))
    .limit(FORUM_POST_PAGE_SIZE)
    .offset((currentPage - 1) * FORUM_POST_PAGE_SIZE);

  const viewerId = viewerRegistrationId;
  const isOwnThread = Boolean(
    viewerId && thread.authorRegistrationId === viewerId,
  );
  const canParticipate = Boolean(viewerId && !thread.isLocked);

  return {
    id: thread.id,
    title: thread.title,
    authorLabel: thread.authorLabel,
    topicId: thread.topicId,
    topicName: thread.topicName,
    topicSlug: thread.topicSlug,
    isLocked: thread.isLocked,
    createdAt: thread.createdAt.toISOString(),
    canEditTitle: Boolean(isOwnThread && !thread.isLocked),
    canDelete: isOwnThread,
    canPost: canParticipate,
    signedIn: Boolean(viewerId),
    openingPost: openingRow
      ? buildForumPostView(openingRow, viewerId, thread.isLocked)
      : null,
    page: currentPage,
    pageCount,
    totalReplies,
    posts: rows.map((post) =>
      buildForumPostView(post, viewerId, thread.isLocked),
    ),
  };
}

async function getRegistrationIdentity(registrationId: string): Promise<{
  fullName: string;
  registrationNumber: string;
} | null> {
  const [row] = await db
    .select({
      fullName: gatekeeperRegistrations.fullName,
      registrationNumber: gatekeeperRegistrations.registrationNumber,
    })
    .from(gatekeeperRegistrations)
    .where(eq(gatekeeperRegistrations.id, registrationId))
    .limit(1);
  return row ?? null;
}

export async function createForumThread(input: {
  registrationId: string;
  topicId: string;
  title: string;
  body: string;
  authorLabelKind: ForumAuthorLabelKind;
}): Promise<ForumMutationResult<{ threadId: string }>> {
  const identity = await getRegistrationIdentity(input.registrationId);
  if (!identity) {
    return {
      ok: false,
      error: "Your registration is no longer available. Request a new sign-in link from the forum.",
    };
  }

  const [topic] = await db
    .select({ id: forumTopics.id })
    .from(forumTopics)
    .where(
      and(
        eq(forumTopics.id, input.topicId),
        eq(forumTopics.isArchived, false),
      ),
    )
    .limit(1);
  if (!topic) {
    return { ok: false, error: "Choose an active topic." };
  }

  const label = forumAuthorLabel(input.authorLabelKind, identity);
  const now = new Date();
  const threadId = await db.transaction(async (tx) => {
    const [thread] = await tx
      .insert(forumThreads)
      .values({
        topicId: input.topicId,
        title: input.title,
        authorRegistrationId: input.registrationId,
        authorLabel: label,
        authorLabelKind: input.authorLabelKind,
        createdAt: now,
        updatedAt: now,
        lastActivityAt: now,
      })
      .returning({ id: forumThreads.id });
    await tx.insert(forumPosts).values({
      threadId: thread.id,
      authorRegistrationId: input.registrationId,
      authorLabel: label,
      authorLabelKind: input.authorLabelKind,
      body: input.body,
      isOpening: true,
      createdAt: now,
      updatedAt: now,
    });
    return thread.id;
  });

  return { ok: true, value: { threadId } };
}

export async function createForumReply(input: {
  registrationId: string;
  threadId: string;
  body: string;
  authorLabelKind: ForumAuthorLabelKind;
}): Promise<ForumMutationResult> {
  const identity = await getRegistrationIdentity(input.registrationId);
  if (!identity) {
    return {
      ok: false,
      error: "Your registration is no longer available. Request a new sign-in link from the forum.",
    };
  }

  const result = await db.transaction(async (tx) => {
    const [thread] = await tx
      .select({
        id: forumThreads.id,
        isLocked: forumThreads.isLocked,
        isHidden: forumThreads.isHidden,
        authorDeletedAt: forumThreads.authorDeletedAt,
      })
      .from(forumThreads)
      .where(eq(forumThreads.id, input.threadId))
      .limit(1);
    if (!thread || thread.isHidden || thread.authorDeletedAt) {
      return "This thread is no longer available." as const;
    }
    if (thread.isLocked) {
      return "This thread is locked, so new replies are closed." as const;
    }

    const now = new Date();
    await tx.insert(forumPosts).values({
      threadId: thread.id,
      authorRegistrationId: input.registrationId,
      authorLabel: forumAuthorLabel(input.authorLabelKind, identity),
      authorLabelKind: input.authorLabelKind,
      body: input.body,
      createdAt: now,
      updatedAt: now,
    });
    await tx
      .update(forumThreads)
      .set({ lastActivityAt: now })
      .where(eq(forumThreads.id, thread.id));
    return null;
  });

  if (result) return { ok: false, error: result };
  return { ok: true };
}

type PostWithThread = {
  id: string;
  threadId: string;
  authorRegistrationId: string | null;
  isOpening: boolean;
  isHidden: boolean;
  deletedAt: Date | null;
  threadIsLocked: boolean;
  threadIsHidden: boolean;
  threadAuthorDeletedAt: Date | null;
};

async function getPostForAuthor(postId: string): Promise<PostWithThread | null> {
  const [row] = await db
    .select({
      id: forumPosts.id,
      threadId: forumPosts.threadId,
      authorRegistrationId: forumPosts.authorRegistrationId,
      isOpening: forumPosts.isOpening,
      isHidden: forumPosts.isHidden,
      deletedAt: forumPosts.deletedAt,
      threadIsLocked: forumThreads.isLocked,
      threadIsHidden: forumThreads.isHidden,
      threadAuthorDeletedAt: forumThreads.authorDeletedAt,
    })
    .from(forumPosts)
    .innerJoin(forumThreads, eq(forumPosts.threadId, forumThreads.id))
    .where(eq(forumPosts.id, postId))
    .limit(1);
  return row ?? null;
}

export async function updateForumPost(input: {
  registrationId: string;
  postId: string;
  body: string;
  authorLabelKind: ForumAuthorLabelKind;
}): Promise<ForumMutationResult> {
  const post = await getPostForAuthor(input.postId);
  if (
    !post ||
    post.threadIsHidden ||
    post.threadAuthorDeletedAt ||
    post.isHidden ||
    post.deletedAt
  ) {
    return { ok: false, error: "This post is no longer available." };
  }
  if (post.authorRegistrationId !== input.registrationId) {
    return { ok: false, error: "You can only edit your own posts." };
  }
  if (post.threadIsLocked) {
    return { ok: false, error: "This thread is locked, so posts cannot be edited." };
  }
  const identity = await getRegistrationIdentity(input.registrationId);
  if (!identity) {
    return { ok: false, error: "Your registration is no longer available." };
  }

  const now = new Date();
  await db
    .update(forumPosts)
    .set({
      body: input.body,
      authorLabel: forumAuthorLabel(input.authorLabelKind, identity),
      authorLabelKind: input.authorLabelKind,
      editedAt: now,
      updatedAt: now,
    })
    .where(eq(forumPosts.id, post.id));
  return { ok: true };
}

export async function deleteForumPost(input: {
  registrationId: string;
  postId: string;
}): Promise<ForumMutationResult> {
  const post = await getPostForAuthor(input.postId);
  if (!post || post.deletedAt || post.isHidden) {
    return { ok: false, error: "This post is no longer available." };
  }
  if (post.authorRegistrationId !== input.registrationId) {
    return { ok: false, error: "You can only delete your own posts." };
  }

  const now = new Date();
  if (post.isOpening) {
    await db.transaction(async (tx) => {
      await tx
        .update(forumThreads)
        .set({ authorDeletedAt: now, updatedAt: now })
        .where(eq(forumThreads.id, post.threadId));
      await tx
        .update(forumPosts)
        .set({ body: "", deletedAt: now, updatedAt: now })
        .where(eq(forumPosts.id, post.id));
    });
  } else if (post.threadIsLocked) {
    return { ok: false, error: "This thread is locked, so replies cannot be deleted." };
  } else {
    await db
      .update(forumPosts)
      .set({ body: "", deletedAt: now, updatedAt: now })
      .where(eq(forumPosts.id, post.id));
  }
  return { ok: true };
}

export async function updateForumThreadTitle(input: {
  registrationId: string;
  threadId: string;
  title: string;
}): Promise<ForumMutationResult> {
  const [thread] = await db
    .select({
      id: forumThreads.id,
      authorRegistrationId: forumThreads.authorRegistrationId,
      isLocked: forumThreads.isLocked,
      isHidden: forumThreads.isHidden,
      authorDeletedAt: forumThreads.authorDeletedAt,
    })
    .from(forumThreads)
    .where(eq(forumThreads.id, input.threadId))
    .limit(1);
  if (!thread || thread.isHidden || thread.authorDeletedAt) {
    return { ok: false, error: "This thread is no longer available." };
  }
  if (thread.authorRegistrationId !== input.registrationId) {
    return { ok: false, error: "You can only rename your own threads." };
  }
  if (thread.isLocked) {
    return { ok: false, error: "This thread is locked, so its title cannot be edited." };
  }
  await db
    .update(forumThreads)
    .set({ title: input.title, updatedAt: new Date() })
    .where(eq(forumThreads.id, thread.id));
  return { ok: true };
}

export async function deleteForumThread(input: {
  registrationId: string;
  threadId: string;
}): Promise<ForumMutationResult> {
  const [thread] = await db
    .select({
      id: forumThreads.id,
      authorRegistrationId: forumThreads.authorRegistrationId,
      isHidden: forumThreads.isHidden,
      authorDeletedAt: forumThreads.authorDeletedAt,
    })
    .from(forumThreads)
    .where(eq(forumThreads.id, input.threadId))
    .limit(1);
  if (!thread || thread.isHidden || thread.authorDeletedAt) {
    return { ok: false, error: "This thread is no longer available." };
  }
  if (thread.authorRegistrationId !== input.registrationId) {
    return { ok: false, error: "You can only delete your own threads." };
  }
  const now = new Date();
  await db
    .update(forumThreads)
    .set({ authorDeletedAt: now, updatedAt: now })
    .where(eq(forumThreads.id, thread.id));
  return { ok: true };
}

export async function reportForumContent(input: {
  reporterRegistrationId: string;
  threadId?: string;
  postId?: string;
  reason: string;
}): Promise<ForumMutationResult> {
  let threadId: string | null = null;
  let postId: string | null = null;
  let authorRegistrationId: string | null = null;

  if (input.postId) {
    const [post] = await db
      .select({
        id: forumPosts.id,
        threadId: forumPosts.threadId,
        authorRegistrationId: forumPosts.authorRegistrationId,
        isHidden: forumPosts.isHidden,
        deletedAt: forumPosts.deletedAt,
        threadIsHidden: forumThreads.isHidden,
        threadAuthorDeletedAt: forumThreads.authorDeletedAt,
      })
      .from(forumPosts)
      .innerJoin(forumThreads, eq(forumPosts.threadId, forumThreads.id))
      .where(eq(forumPosts.id, input.postId))
      .limit(1);
    if (
      !post ||
      post.isHidden ||
      post.deletedAt ||
      post.threadIsHidden ||
      post.threadAuthorDeletedAt
    ) {
      return { ok: false, error: "This post is no longer available." };
    }
    threadId = post.threadId;
    postId = post.id;
    authorRegistrationId = post.authorRegistrationId;
  } else if (input.threadId) {
    const [thread] = await db
      .select({
        id: forumThreads.id,
        authorRegistrationId: forumThreads.authorRegistrationId,
        isHidden: forumThreads.isHidden,
        authorDeletedAt: forumThreads.authorDeletedAt,
      })
      .from(forumThreads)
      .where(eq(forumThreads.id, input.threadId))
      .limit(1);
    if (!thread || thread.isHidden || thread.authorDeletedAt) {
      return { ok: false, error: "This thread is no longer available." };
    }
    threadId = thread.id;
    authorRegistrationId = thread.authorRegistrationId;
  } else {
    return { ok: false, error: "Choose something to report." };
  }

  if (authorRegistrationId === input.reporterRegistrationId) {
    return { ok: false, error: "You cannot report your own contribution." };
  }

  const duplicateWhere = postId
    ? and(
        eq(forumReports.reporterRegistrationId, input.reporterRegistrationId),
        eq(forumReports.postId, postId),
        isNull(forumReports.resolvedAt),
      )
    : and(
        eq(forumReports.reporterRegistrationId, input.reporterRegistrationId),
        eq(forumReports.threadId, threadId),
        isNull(forumReports.postId),
        isNull(forumReports.resolvedAt),
      );
  const [duplicate] = await db
    .select({ id: forumReports.id })
    .from(forumReports)
    .where(duplicateWhere)
    .limit(1);
  if (duplicate) {
    return { ok: false, error: "You have already reported this. A moderator will review it." };
  }

  await db.insert(forumReports).values({
    threadId,
    postId,
    reporterRegistrationId: input.reporterRegistrationId,
    reason: input.reason,
  });
  return { ok: true };
}
