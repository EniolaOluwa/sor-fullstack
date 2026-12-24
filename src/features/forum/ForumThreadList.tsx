import Link from "next/link";
import { ArrowRight, Lock, MessageCircle } from "lucide-react";
import { forumThreadPath, forumTopicPath } from "@/lib/forum/urls";
import type { ForumThreadListItem } from "@/server/services/forum";
import { TopicAvatar } from "./ForumAvatar";
import { formatForumDate } from "./format";
import styles from "./Forum.module.css";

type ForumThreadListProps = {
  threads: ForumThreadListItem[];
  showTopic?: boolean;
  emptyTitle?: string;
  emptyBody?: string;
};

export default function ForumThreadList({
  threads,
  showTopic = false,
  emptyTitle = "No threads here yet",
  emptyBody = "Be the first to start a conversation in this topic.",
}: ForumThreadListProps) {
  if (threads.length === 0) {
    return (
      <div className={styles.emptyState}>
        <span className={styles.emptyIcon} aria-hidden="true">
          <MessageCircle size={24} strokeWidth={1.8} />
        </span>
        <h3 className={styles.emptyTitle}>{emptyTitle}</h3>
        <p className={styles.emptyBody}>{emptyBody}</p>
      </div>
    );
  }

  return (
    <ol className={styles.feedList}>
      {threads.map((thread) => {
        const community = (
          <>
            <TopicAvatar name={thread.topicName} />
            <span>{thread.topicName}</span>
          </>
        );

        return (
          <li key={thread.id} className={styles.feedCard}>
            <div className={styles.feedHeader}>
              {showTopic ? (
                <>
                  <Link
                    href={forumTopicPath(thread.topicSlug)}
                    className={styles.communityLink}
                  >
                    {community}
                  </Link>
                  <span className={styles.feedDot} aria-hidden="true">
                    ·
                  </span>
                </>
              ) : null}
              <span className={styles.feedByline}>
                Posted by <strong>{thread.authorLabel}</strong>
              </span>
              <span className={styles.feedDot} aria-hidden="true">
                ·
              </span>
              <span>{formatForumDate(thread.createdAt)}</span>
              {thread.isLocked ? (
                <span className={styles.lockedTag}>
                  <Lock size={11} strokeWidth={2.2} aria-hidden="true" />
                  Locked
                </span>
              ) : null}
            </div>

            <Link
              href={forumThreadPath(thread.id)}
              className={styles.feedTitle}
            >
              {thread.title}
            </Link>

            {thread.excerpt ? (
              <p className={styles.feedExcerpt}>{thread.excerpt}</p>
            ) : null}

            <div className={styles.feedFooter}>
              <Link
                href={forumThreadPath(thread.id)}
                className={styles.feedStat}
              >
                <MessageCircle size={14} strokeWidth={2} aria-hidden="true" />
                {thread.replyCount}{" "}
                {thread.replyCount === 1 ? "reply" : "replies"}
              </Link>
              <span className={styles.feedActivity}>
                Last activity {formatForumDate(thread.lastActivityAt)}
              </span>
              <Link
                href={forumThreadPath(thread.id)}
                className={styles.feedRead}
              >
                Read thread
                <ArrowRight size={14} strokeWidth={2.2} aria-hidden="true" />
              </Link>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
