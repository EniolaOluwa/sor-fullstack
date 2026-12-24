import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { PenLine } from "lucide-react";
import { AuthorAvatar } from "@/features/forum/ForumAvatar";
import ForumLayout from "@/features/forum/ForumLayout";
import ForumSortTabs from "@/features/forum/ForumSortTabs";
import ForumThreadList from "@/features/forum/ForumThreadList";
import styles from "@/features/forum/Forum.module.css";
import {
  FORUM_MASTHEAD,
  FORUM_RECENT_THREAD_LIMIT,
} from "@/lib/forum/constants";
import { forumPath } from "@/lib/forum/urls";
import { getForumViewer } from "@/server/forum/viewer";
import {
  listForumTopicsWithActivity,
  listRecentForumThreads,
  type ForumFeedSort,
} from "@/server/services/forum";

export const metadata: Metadata = {
  title: "Community forum — DLCF Lugbe",
  description:
    "Ask questions, share travel plans and encourage one another before the retreat. Anyone can read; registered guests can post.",
  robots: { index: false, follow: false },
};

export const instant = false;

type ForumHomePageProps = {
  searchParams: Promise<{ sort?: string | string[] }>;
};

export default async function ForumPage({ searchParams }: ForumHomePageProps) {
  await connection();

  const query = await searchParams;
  const rawSort = Array.isArray(query.sort) ? query.sort[0] : query.sort;
  const sort: ForumFeedSort = rawSort === "latest" ? "latest" : "active";

  const [viewer, topics, recent] = await Promise.all([
    getForumViewer(),
    listForumTopicsWithActivity(),
    listRecentForumThreads(FORUM_RECENT_THREAD_LIMIT, sort),
  ]);

  return (
    <ForumLayout
      viewer={viewer}
      topics={topics}
      homeActive
      masthead={FORUM_MASTHEAD}
    >
      <Link
        href={forumPath(viewer ? "new" : "join")}
        className={styles.createPrompt}
      >
        <AuthorAvatar label="you" size="md" />
        <span className={styles.createPromptField}>
          {viewer
            ? "Start a conversation, ask a question or share an update…"
            : "Sign in with your registration email to start a thread or reply…"}
        </span>
        <span className={styles.createPromptAction}>
          <PenLine size={15} strokeWidth={2.2} aria-hidden="true" />
          <span>{viewer ? "New thread" : "Sign in"}</span>
        </span>
      </Link>

      <ForumSortTabs basePath={forumPath()} sort={sort} />

      <ForumThreadList
        threads={recent}
        showTopic
        emptyTitle="No conversations yet"
        emptyBody="Once a registered guest starts a thread, it will appear here."
      />
    </ForumLayout>
  );
}
