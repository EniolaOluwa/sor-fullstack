import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import {
  PostModerationButton,
  ThreadModerationPanel,
} from "@/features/cms/ForumThreadModerator";
import { formatCmsDate } from "@/features/cms/format";
import ui from "@/features/cms/cms-ui.module.css";
import styles from "@/features/cms/ForumModeration.module.css";
import { cmsBasePath, cmsPath } from "@/lib/cms/constants";
import { getCurrentCmsUser } from "@/server/cms/guards";
import {
  getAdminForumThread,
  listAdminForumTopics,
} from "@/server/services/forum-moderation";

export const metadata: Metadata = {
  title: "Forum thread",
};

export const instant = false;

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function CmsForumThreadPage({
  params,
}: {
  params: Promise<{ threadId: string }>;
}) {
  await connection();
  const user = await getCurrentCmsUser();
  if (!user) redirect(cmsPath("login"));
  const basePath = cmsBasePath();
  if (!basePath) redirect("/");

  const { threadId } = await params;
  if (!UUID_PATTERN.test(threadId)) notFound();

  const [thread, topics] = await Promise.all([
    getAdminForumThread(threadId),
    listAdminForumTopics(),
  ]);
  if (!thread) notFound();

  return (
    <div className={ui.page}>
      <header className={ui.header}>
        <div className={ui.headerText}>
          <Link
            href={`${basePath}/forum`}
            className={`${ui.button} ${ui.secondary} ${ui.small}`}
          >
            ← All threads
          </Link>
          <p className={ui.eyebrow}>Forum · {thread.topicName}</p>
          <h1 className={ui.title}>{thread.title}</h1>
          <p className={ui.lead}>
            The public label is what visitors see. The registered identity is
            shown only here in the CMS for moderation.
          </p>
        </div>
      </header>

      <ThreadModerationPanel
        threadId={thread.id}
        isLocked={thread.isLocked}
        isHidden={thread.isHidden}
        topicId={thread.topicId}
        topics={topics.map((topic) => ({ id: topic.id, name: topic.name }))}
      />

      <section className={`${ui.card} ${styles.threadMeta}`}>
        <span>
          Public label: <strong>{thread.authorLabel}</strong>
        </span>
        <span>
          Registrant:{" "}
          <strong>{thread.registeredName ?? "Registration deleted"}</strong>
          {thread.registrationNumber ? ` · ${thread.registrationNumber}` : ""}
        </span>
        <span>Started {formatCmsDate(thread.createdAt)}</span>
        <span>Last activity {formatCmsDate(thread.lastActivityAt)}</span>
        {thread.authorDeleted ? <span>Deleted by author</span> : null}
      </section>

      <section aria-labelledby="forum-cms-posts-title">
        <h2 id="forum-cms-posts-title" className={styles.sectionTitle}>
          Posts ({thread.posts.length})
        </h2>
        <div className={styles.reportList}>
          {thread.posts.map((post) => (
            <article
              key={post.id}
              className={`${ui.card} ${styles.postCard}`}
            >
              <div className={styles.postHead}>
                <div>
                  <p className={styles.postAuthor}>
                    {post.authorLabel}
                    {post.isOpening ? " · Opening post" : ""}
                  </p>
                  <p className={styles.postIdentity}>
                    {post.registeredName ?? "Registration deleted"}
                    {post.registrationNumber
                      ? ` · ${post.registrationNumber}`
                      : ""}{" "}
                    · {formatCmsDate(post.createdAt)}
                    {post.editedAt
                      ? ` · Edited ${formatCmsDate(post.editedAt)}`
                      : ""}
                  </p>
                </div>
                <div className={styles.badges}>
                  {post.isHidden ? (
                    <span className={`${ui.badge} ${ui.badgeDanger}`}>
                      Hidden
                    </span>
                  ) : null}
                  {post.deletedAt ? (
                    <span className={ui.badge}>Deleted by author</span>
                  ) : null}
                  {post.openReports > 0 ? (
                    <span className={`${ui.badge} ${ui.badgeDanger}`}>
                      {post.openReports} open report
                      {post.openReports === 1 ? "" : "s"}
                    </span>
                  ) : null}
                  <PostModerationButton
                    postId={post.id}
                    isHidden={post.isHidden}
                  />
                </div>
              </div>
              <p
                className={`${styles.postBody} ${
                  post.isHidden || post.deletedAt
                    ? styles.postBodyHidden
                    : ""
                }`}
              >
                {post.isHidden
                  ? "This post is hidden from the public forum."
                  : post.deletedAt
                    ? "This post was deleted by its author."
                    : post.body}
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
