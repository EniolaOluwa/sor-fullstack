import "server-only";
import {
  and,
  asc,
  count,
  desc,
  eq,
  ilike,
  isNull,
  or,
  sql,
  type SQL,
} from "drizzle-orm";
import { FORUM_ADMIN_THREAD_PAGE_SIZE } from "@/lib/forum/constants";
import { slugify } from "@/lib/slug";
import { db } from "../db/client";
import {
  cmsUsers,
  forumPosts,
  forumReports,
  forumThreads,
  forumTopics,
  gatekeeperRegistrations,
} from "../db/schema";

export type AdminForumTopic = {
  id: string;
  name: string;
  slug: string;
  description: string;
  position: number;
  isArchived: boolean;
  threadCount: number;
};

export type AdminForumThreadListItem = {
  id: string;
  title: string;
  topicId: string;
  topicName: string;
  authorLabel: string;
  registeredName: string | null;
  registrationNumber: string | null;
  isLocked: boolean;
  isHidden: boolean;
  authorDeleted: boolean;
  replyCount: number;
  openReports: number;
  createdAt: string;
  lastActivityAt: string;
};

export type AdminForumReport = {
  id: string;
  threadId: string;
  threadTitle: string;
  postId: string | null;
  postBody: string | null;
  targetAuthorLabel: string;
  reporterName: string | null;
  reporterRegistrationNumber: string | null;
  reason: string;
  resolved: boolean;
  resolvedAt: string | null;
  resolvedBy: string | null;
  createdAt: string;
};

export type AdminForumPost = {
  id: string;
  authorLabel: string;
  registeredName: string | null;
  registrationNumber: string | null;
  body: string;
  isOpening: boolean;
  isHidden: boolean;
  deletedAt: string | null;
  editedAt: string | null;
  createdAt: string;
  openReports: number;
};

export type AdminForumThreadDetail = {
  id: string;
  title: string;
  topicId: string;
  topicName: string;
  authorLabel: string;
  registeredName: string | null;
  registrationNumber: string | null;
  isLocked: boolean;
  isHidden: boolean;
  authorDeleted: boolean;
  createdAt: string;
  lastActivityAt: string;
  posts: AdminForumPost[];
};

export type ModerationResult = { ok: true } | { ok: false; error: string };

function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, (character) => `\\${character}`);
}

export type AdminThreadFilters = {
  status?: "all" | "hidden" | "locked" | "reported";
  q?: string;
  page?: number;
};

export async function listAdminForumThreads(
  filters: AdminThreadFilters = {},
): Promise<{
  threads: AdminForumThreadListItem[];
  total: number;
  page: number;
  pageCount: number;
}> {
  const page = Math.max(1, Math.floor(filters.page ?? 1));
  const conditions: SQL[] = [];

  if (filters.status === "hidden") {
    conditions.push(eq(forumThreads.isHidden, true));
  } else if (filters.status === "locked") {
    conditions.push(eq(forumThreads.isLocked, true));
  } else if (filters.status === "reported") {
    conditions.push(
      sql`exists (
        select 1 from forum_reports fr
        where fr.thread_id = ${forumThreads.id}
          and fr.resolved_at is null
      )`,
    );
  }

  if (filters.q) {
    const pattern = `%${escapeLike(filters.q)}%`;
    const search = or(
      ilike(forumThreads.title, pattern),
      ilike(forumThreads.authorLabel, pattern),
      ilike(gatekeeperRegistrations.fullName, pattern),
      ilike(gatekeeperRegistrations.registrationNumber, pattern),
    );
    if (search) conditions.push(search);
  }

  const where = conditions.length ? and(...conditions) : undefined;

  const [totalRow] = await db
    .select({ total: count() })
    .from(forumThreads)
    .leftJoin(
      gatekeeperRegistrations,
      eq(forumThreads.authorRegistrationId, gatekeeperRegistrations.id),
    )
    .where(where);
  const total = Number(totalRow?.total ?? 0);
  const pageCount = Math.max(
    1,
    Math.ceil(total / FORUM_ADMIN_THREAD_PAGE_SIZE),
  );

  const rows = await db
    .select({
      id: forumThreads.id,
      title: forumThreads.title,
      topicId: forumThreads.topicId,
      topicName: forumTopics.name,
      authorLabel: forumThreads.authorLabel,
      registeredName: gatekeeperRegistrations.fullName,
      registrationNumber: gatekeeperRegistrations.registrationNumber,
      isLocked: forumThreads.isLocked,
      isHidden: forumThreads.isHidden,
      authorDeletedAt: forumThreads.authorDeletedAt,
      createdAt: forumThreads.createdAt,
      lastActivityAt: forumThreads.lastActivityAt,
      replyCount: sql<number>`(
        select count(*)::int from forum_posts fp
        where fp.thread_id = ${forumThreads.id}
          and fp.is_opening = false
      )`.mapWith(Number),
      openReports: sql<number>`(
        select count(*)::int from forum_reports fr
        where fr.thread_id = ${forumThreads.id}
          and fr.resolved_at is null
      )`.mapWith(Number),
    })
    .from(forumThreads)
    .innerJoin(forumTopics, eq(forumThreads.topicId, forumTopics.id))
    .leftJoin(
      gatekeeperRegistrations,
      eq(forumThreads.authorRegistrationId, gatekeeperRegistrations.id),
    )
    .where(where)
    .orderBy(desc(forumThreads.lastActivityAt))
    .limit(FORUM_ADMIN_THREAD_PAGE_SIZE)
    .offset((page - 1) * FORUM_ADMIN_THREAD_PAGE_SIZE);

  return {
    threads: rows.map((row) => ({
      id: row.id,
      title: row.title,
      topicId: row.topicId,
      topicName: row.topicName,
      authorLabel: row.authorLabel,
      registeredName: row.registeredName,
      registrationNumber: row.registrationNumber,
      isLocked: row.isLocked,
      isHidden: row.isHidden,
      authorDeleted: row.authorDeletedAt !== null,
      replyCount: row.replyCount,
      openReports: row.openReports,
      createdAt: row.createdAt.toISOString(),
      lastActivityAt: row.lastActivityAt.toISOString(),
    })),
    total,
    page,
    pageCount,
  };
}

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function getAdminForumThread(
  threadId: string,
): Promise<AdminForumThreadDetail | null> {
  if (!UUID_PATTERN.test(threadId)) return null;
  const [thread] = await db
    .select({
      id: forumThreads.id,
      title: forumThreads.title,
      topicId: forumThreads.topicId,
      topicName: forumTopics.name,
      authorLabel: forumThreads.authorLabel,
      registeredName: gatekeeperRegistrations.fullName,
      registrationNumber: gatekeeperRegistrations.registrationNumber,
      isLocked: forumThreads.isLocked,
      isHidden: forumThreads.isHidden,
      authorDeletedAt: forumThreads.authorDeletedAt,
      createdAt: forumThreads.createdAt,
      lastActivityAt: forumThreads.lastActivityAt,
    })
    .from(forumThreads)
    .innerJoin(forumTopics, eq(forumThreads.topicId, forumTopics.id))
    .leftJoin(
      gatekeeperRegistrations,
      eq(forumThreads.authorRegistrationId, gatekeeperRegistrations.id),
    )
    .where(eq(forumThreads.id, threadId))
    .limit(1);
  if (!thread) return null;

  const posts = await db
    .select({
      id: forumPosts.id,
      authorLabel: forumPosts.authorLabel,
      registeredName: gatekeeperRegistrations.fullName,
      registrationNumber: gatekeeperRegistrations.registrationNumber,
      body: forumPosts.body,
      isOpening: forumPosts.isOpening,
      isHidden: forumPosts.isHidden,
      deletedAt: forumPosts.deletedAt,
      editedAt: forumPosts.editedAt,
      createdAt: forumPosts.createdAt,
      openReports: sql<number>`(
        select count(*)::int from forum_reports fr
        where fr.post_id = ${forumPosts.id}
          and fr.resolved_at is null
      )`.mapWith(Number),
    })
    .from(forumPosts)
    .leftJoin(
      gatekeeperRegistrations,
      eq(forumPosts.authorRegistrationId, gatekeeperRegistrations.id),
    )
    .where(eq(forumPosts.threadId, threadId))
    .orderBy(asc(forumPosts.createdAt), asc(forumPosts.id));

  return {
    id: thread.id,
    title: thread.title,
    topicId: thread.topicId,
    topicName: thread.topicName,
    authorLabel: thread.authorLabel,
    registeredName: thread.registeredName,
    registrationNumber: thread.registrationNumber,
    isLocked: thread.isLocked,
    isHidden: thread.isHidden,
    authorDeleted: thread.authorDeletedAt !== null,
    createdAt: thread.createdAt.toISOString(),
    lastActivityAt: thread.lastActivityAt.toISOString(),
    posts: posts.map((post) => ({
      id: post.id,
      authorLabel: post.authorLabel,
      registeredName: post.registeredName,
      registrationNumber: post.registrationNumber,
      body: post.body,
      isOpening: post.isOpening,
      isHidden: post.isHidden,
      deletedAt: post.deletedAt ? post.deletedAt.toISOString() : null,
      editedAt: post.editedAt ? post.editedAt.toISOString() : null,
      createdAt: post.createdAt.toISOString(),
      openReports: post.openReports,
    })),
  };
}

export async function listAdminForumReports(
  status: "open" | "resolved",
): Promise<AdminForumReport[]> {
  const rows = await db
    .select({
      id: forumReports.id,
      threadId: forumReports.threadId,
      threadTitle: forumThreads.title,
      postId: forumReports.postId,
      postBody: forumPosts.body,
      postHidden: forumPosts.isHidden,
      postDeletedAt: forumPosts.deletedAt,
      threadHidden: forumThreads.isHidden,
      targetThreadLabel: forumThreads.authorLabel,
      targetPostLabel: forumPosts.authorLabel,
      reporterName: gatekeeperRegistrations.fullName,
      reporterRegistrationNumber:
        gatekeeperRegistrations.registrationNumber,
      reason: forumReports.reason,
      resolvedAt: forumReports.resolvedAt,
      resolvedBy: cmsUsers.name,
      createdAt: forumReports.createdAt,
    })
    .from(forumReports)
    .innerJoin(forumThreads, eq(forumReports.threadId, forumThreads.id))
    .leftJoin(forumPosts, eq(forumReports.postId, forumPosts.id))
    .leftJoin(
      gatekeeperRegistrations,
      eq(forumReports.reporterRegistrationId, gatekeeperRegistrations.id),
    )
    .leftJoin(cmsUsers, eq(forumReports.resolvedByCmsUserId, cmsUsers.id))
    .where(
      status === "open"
        ? isNull(forumReports.resolvedAt)
        : sql`${forumReports.resolvedAt} is not null`,
    )
    .orderBy(
      status === "open"
        ? asc(forumReports.createdAt)
        : desc(forumReports.resolvedAt),
    )
    .limit(200);

  return rows.map((row) => ({
    id: row.id,
    threadId: row.threadId,
    threadTitle: row.threadTitle,
    postId: row.postId,
    postBody:
      row.postId && row.postHidden
        ? "[hidden by moderator]"
        : row.postId && row.postDeletedAt
          ? "[deleted by author]"
          : row.postBody,
    targetAuthorLabel:
      row.targetPostLabel ?? row.targetThreadLabel ?? "Unknown",
    reporterName: row.reporterName,
    reporterRegistrationNumber: row.reporterRegistrationNumber,
    reason: row.reason,
    resolved: row.resolvedAt !== null,
    resolvedAt: row.resolvedAt ? row.resolvedAt.toISOString() : null,
    resolvedBy: row.resolvedBy,
    createdAt: row.createdAt.toISOString(),
  }));
}

export async function listAdminForumTopics(): Promise<AdminForumTopic[]> {
  const rows = await db
    .select({
      id: forumTopics.id,
      name: forumTopics.name,
      slug: forumTopics.slug,
      description: forumTopics.description,
      position: forumTopics.position,
      isArchived: forumTopics.isArchived,
      threadCount: sql<number>`(
        select count(*)::int from forum_threads ft
        where ft.topic_id = ${forumTopics.id}
      )`.mapWith(Number),
    })
    .from(forumTopics)
    .orderBy(asc(forumTopics.position), asc(forumTopics.name));
  return rows;
}

export async function setForumThreadLocked(
  threadId: string,
  isLocked: boolean,
): Promise<ModerationResult> {
  const updated = await db
    .update(forumThreads)
    .set({ isLocked, updatedAt: new Date() })
    .where(eq(forumThreads.id, threadId))
    .returning({ id: forumThreads.id });
  return updated.length
    ? { ok: true }
    : { ok: false, error: "That thread no longer exists." };
}

export async function setForumThreadHidden(
  threadId: string,
  isHidden: boolean,
  cmsUserId: string,
): Promise<ModerationResult> {
  const now = new Date();
  const updated = await db
    .update(forumThreads)
    .set({
      isHidden,
      hiddenAt: isHidden ? now : null,
      hiddenByCmsUserId: isHidden ? cmsUserId : null,
      updatedAt: now,
    })
    .where(eq(forumThreads.id, threadId))
    .returning({ id: forumThreads.id });
  return updated.length
    ? { ok: true }
    : { ok: false, error: "That thread no longer exists." };
}

export async function setForumPostHidden(
  postId: string,
  isHidden: boolean,
  cmsUserId: string,
): Promise<ModerationResult> {
  const now = new Date();
  const updated = await db
    .update(forumPosts)
    .set({
      isHidden,
      hiddenAt: isHidden ? now : null,
      hiddenByCmsUserId: isHidden ? cmsUserId : null,
      updatedAt: now,
    })
    .where(eq(forumPosts.id, postId))
    .returning({ id: forumPosts.id });
  return updated.length
    ? { ok: true }
    : { ok: false, error: "That post no longer exists." };
}

export async function moveForumThreadTopic(
  threadId: string,
  topicId: string,
): Promise<ModerationResult> {
  const [topic] = await db
    .select({ id: forumTopics.id })
    .from(forumTopics)
    .where(eq(forumTopics.id, topicId))
    .limit(1);
  if (!topic) return { ok: false, error: "That topic no longer exists." };

  const updated = await db
    .update(forumThreads)
    .set({ topicId, updatedAt: new Date() })
    .where(eq(forumThreads.id, threadId))
    .returning({ id: forumThreads.id });
  return updated.length
    ? { ok: true }
    : { ok: false, error: "That thread no longer exists." };
}

export async function resolveForumReport(
  reportId: string,
  cmsUserId: string,
): Promise<ModerationResult> {
  const updated = await db
    .update(forumReports)
    .set({ resolvedAt: new Date(), resolvedByCmsUserId: cmsUserId })
    .where(eq(forumReports.id, reportId))
    .returning({ id: forumReports.id });
  return updated.length
    ? { ok: true }
    : { ok: false, error: "That report no longer exists." };
}

export async function createForumTopic(input: {
  name: string;
  description: string;
}): Promise<{ ok: true; topic: AdminForumTopic } | { ok: false; error: string }> {
  const base = slugify(input.name) || "topic";
  const existing = await db
    .select({ slug: forumTopics.slug, position: forumTopics.position })
    .from(forumTopics)
    .orderBy(asc(forumTopics.position));
  const existingSlugs = new Set(existing.map((row) => row.slug));
  let slug = base;
  let suffix = 2;
  while (existingSlugs.has(slug)) {
    slug = `${base.slice(0, 70)}-${suffix}`;
    suffix += 1;
  }
  const position =
    existing.length > 0
      ? Math.max(...existing.map((row) => row.position)) + 1
      : 0;

  const [created] = await db
    .insert(forumTopics)
    .values({
      name: input.name,
      slug,
      description: input.description,
      position,
    })
    .returning();

  return {
    ok: true,
    topic: {
      id: created.id,
      name: created.name,
      slug: created.slug,
      description: created.description,
      position: created.position,
      isArchived: created.isArchived,
      threadCount: 0,
    },
  };
}

export async function updateForumTopic(
  topicId: string,
  input: { name: string; description: string },
): Promise<ModerationResult> {
  const updated = await db
    .update(forumTopics)
    .set({
      name: input.name,
      description: input.description,
      updatedAt: new Date(),
    })
    .where(eq(forumTopics.id, topicId))
    .returning({ id: forumTopics.id });
  return updated.length
    ? { ok: true }
    : { ok: false, error: "That topic no longer exists." };
}

export async function setForumTopicArchived(
  topicId: string,
  isArchived: boolean,
): Promise<ModerationResult> {
  if (isArchived) {
    const [active] = await db
      .select({ total: count() })
      .from(forumTopics)
      .where(eq(forumTopics.isArchived, false));
    const [target] = await db
      .select({ isArchived: forumTopics.isArchived })
      .from(forumTopics)
      .where(eq(forumTopics.id, topicId))
      .limit(1);
    if (!target) return { ok: false, error: "That topic no longer exists." };
    if (!target.isArchived && Number(active?.total ?? 0) <= 1) {
      return {
        ok: false,
        error: "Keep at least one active topic so new threads have somewhere to go.",
      };
    }
  }

  const updated = await db
    .update(forumTopics)
    .set({ isArchived, updatedAt: new Date() })
    .where(eq(forumTopics.id, topicId))
    .returning({ id: forumTopics.id });
  return updated.length
    ? { ok: true }
    : { ok: false, error: "That topic no longer exists." };
}

export async function moveForumTopic(
  topicId: string,
  direction: "up" | "down",
): Promise<ModerationResult> {
  const topics = await db
    .select({ id: forumTopics.id, position: forumTopics.position })
    .from(forumTopics)
    .orderBy(asc(forumTopics.position), asc(forumTopics.name));

  const index = topics.findIndex((topic) => topic.id === topicId);
  if (index < 0) return { ok: false, error: "That topic no longer exists." };
  const swapIndex = direction === "up" ? index - 1 : index + 1;
  if (swapIndex < 0 || swapIndex >= topics.length) return { ok: true };

  const current = topics[index];
  const other = topics[swapIndex];
  if (!current || !other) return { ok: true };

  await db.transaction(async (tx) => {
    await tx
      .update(forumTopics)
      .set({ position: other.position, updatedAt: new Date() })
      .where(eq(forumTopics.id, current.id));
    await tx
      .update(forumTopics)
      .set({ position: current.position, updatedAt: new Date() })
      .where(eq(forumTopics.id, other.id));
  });
  return { ok: true };
}
