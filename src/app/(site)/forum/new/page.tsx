import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft } from "lucide-react";
import ForumComposer from "@/features/forum/ForumComposer";
import ForumLayout from "@/features/forum/ForumLayout";
import styles from "@/features/forum/Forum.module.css";
import { createForumThreadAction } from "@/features/forum/actions";
import { FORUM_MASTHEAD } from "@/lib/forum/constants";
import { forumJoinPath, forumPath } from "@/lib/forum/urls";
import { getForumViewer } from "@/server/forum/viewer";
import { listActiveForumTopics } from "@/server/services/forum";

export const metadata: Metadata = {
  title: "Start a thread — Community forum",
  robots: { index: false, follow: false },
};

export const instant = false;

type NewThreadPageProps = {
  searchParams: Promise<{ topic?: string | string[] }>;
};

export default async function NewForumThreadPage({
  searchParams,
}: NewThreadPageProps) {
  await connection();

  const viewer = await getForumViewer();
  if (!viewer) redirect(forumJoinPath());

  const query = await searchParams;
  const topicParam = Array.isArray(query.topic) ? query.topic[0] : query.topic;
  const topics = await listActiveForumTopics();
  const initialTopic = topics.find((topic) => topic.slug === topicParam);

  return (
    <ForumLayout
      viewer={viewer}
      topics={topics}
      masthead={FORUM_MASTHEAD}
    >
      <div className={styles.backRow}>
        <Link href={forumPath()} className={styles.backLink}>
          <ArrowLeft size={15} strokeWidth={2.2} aria-hidden="true" />
          Back to the forum
        </Link>
      </div>

      <div className={styles.pageCard}>
        <div>
          <p className={styles.sideKicker}>New thread</p>
          <h2 className={styles.pageTitle}>What would you like to share?</h2>
          <p className={styles.pageLead} style={{ marginTop: "var(--space-3)" }}>
            Everyone can read this thread. Choose how your name appears before
            posting — you can use a different label on every message.
          </p>
        </div>

        {topics.length === 0 ? (
          <p className={styles.inlineError} role="alert">
            There are no active topics right now. Please check back soon.
          </p>
        ) : (
          <ForumComposer
            action={createForumThreadAction}
            mode="thread"
            topics={topics.map((topic) => ({
              id: topic.id,
              name: topic.name,
            }))}
            initialTopicId={initialTopic?.id}
            submitLabel="Post thread"
          />
        )}
      </div>
    </ForumLayout>
  );
}
