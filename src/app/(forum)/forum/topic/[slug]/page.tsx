import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft } from "lucide-react";
import { TopicAvatar } from "@/features/forum/ForumAvatar";
import ForumLayout from "@/features/forum/ForumLayout";
import ForumPagination from "@/features/forum/ForumPagination";
import ForumSortTabs from "@/features/forum/ForumSortTabs";
import ForumThreadList from "@/features/forum/ForumThreadList";
import styles from "@/features/forum/Forum.module.css";
import { FORUM_MASTHEAD } from "@/lib/forum/constants";
import { forumPath, forumTopicPath } from "@/lib/forum/urls";
import { getForumViewer } from "@/server/forum/viewer";
import {
  getForumTopicBySlug,
  listActiveForumTopics,
  listForumThreadsByTopic,
  type ForumFeedSort,
} from "@/server/services/forum";

export const metadata: Metadata = {
  title: "Forum topic — DLCF Lugbe",
  robots: { index: false, follow: false },
};

export const instant = false;

type TopicPageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{
    page?: string | string[];
    sort?: string | string[];
  }>;
};

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

export default async function ForumTopicPage({
  params,
  searchParams,
}: TopicPageProps) {
  await connection();
  const { slug } = await params;
  const query = await searchParams;
  const page = Number.parseInt(first(query.page) || "1", 10) || 1;
  const sort: ForumFeedSort =
    first(query.sort) === "latest" ? "latest" : "active";

  const topic = await getForumTopicBySlug(slug);
  if (!topic) notFound();

  const [viewer, navTopics, threadPage] = await Promise.all([
    getForumViewer(),
    listActiveForumTopics(),
    listForumThreadsByTopic(topic.id, page, sort),
  ]);

  const startHref = `${forumPath("new")}?topic=${encodeURIComponent(topic.slug)}`;

  return (
    <ForumLayout
      viewer={viewer}
      topics={navTopics}
      activeTopicSlug={topic.slug}
      masthead={FORUM_MASTHEAD}
    >
      <div className={styles.backRow}>
        <Link href={forumPath()} className={styles.backLink}>
          <ArrowLeft size={15} strokeWidth={2.2} aria-hidden="true" />
          All conversations
        </Link>
      </div>

      <header className={styles.topicHeader}>
        <div className={styles.topicHeaderMain}>
          <TopicAvatar name={topic.name} size="lg" />
          <div>
            <p className={styles.sideKicker}>Topic</p>
            <h2 className={styles.topicHeaderTitle}>{topic.name}</h2>
            <p className={styles.topicHeaderDesc}>
              {topic.description || "Read the conversations in this topic."}
            </p>
          </div>
        </div>

        {topic.isArchived ? (
          <div className={styles.archivedBanner}>
            This topic is archived. Its conversations remain readable, but new
            threads can no longer be started here.
          </div>
        ) : null}

        <div className={styles.topicHeaderFooter}>
          <div className={styles.topicHeaderStats}>
            <span>
              <strong>{threadPage.total}</strong>{" "}
              {threadPage.total === 1 ? "thread" : "threads"}
            </span>
            <span>
              Sort by {sort === "latest" ? "newest first" : "recent activity"}
            </span>
          </div>
          {!topic.isArchived ? (
            <Link
              href={viewer ? startHref : forumPath("join")}
              className={styles.primaryButton}
            >
              {viewer ? "Start a thread" : "Sign in to post"}
            </Link>
          ) : null}
        </div>
      </header>

      <ForumSortTabs basePath={forumTopicPath(topic.slug)} sort={sort} />

      <ForumThreadList
        threads={threadPage.threads}
        emptyTitle="No threads in this topic yet"
        emptyBody="Start the first conversation and give others somewhere to join in."
      />

      <ForumPagination
        basePath={forumTopicPath(topic.slug)}
        page={threadPage.page}
        pageCount={threadPage.pageCount}
      />
    </ForumLayout>
  );
}
