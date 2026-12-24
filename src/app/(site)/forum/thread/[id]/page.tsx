import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft, Lock, MessageCircle } from "lucide-react";
import { AuthorAvatar, TopicAvatar } from "@/features/forum/ForumAvatar";
import ForumComposer from "@/features/forum/ForumComposer";
import ForumLayout from "@/features/forum/ForumLayout";
import ForumPagination from "@/features/forum/ForumPagination";
import ForumPostActions from "@/features/forum/ForumPostActions";
import ForumThreadActions from "@/features/forum/ForumThreadActions";
import { formatForumDate } from "@/features/forum/format";
import { createForumReplyAction } from "@/features/forum/actions";
import styles from "@/features/forum/Forum.module.css";
import { FORUM_MASTHEAD } from "@/lib/forum/constants";
import {
  forumJoinPath,
  forumThreadPath,
  forumTopicPath,
} from "@/lib/forum/urls";
import { getForumViewer } from "@/server/forum/viewer";
import {
  getForumThreadDetail,
  listActiveForumTopics,
} from "@/server/services/forum";

export const metadata: Metadata = {
  title: "Forum thread — DLCF Lugbe",
  robots: { index: false, follow: false },
};

export const instant = false;

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type ThreadPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
};

export default async function ForumThreadPage({
  params,
  searchParams,
}: ThreadPageProps) {
  await connection();
  const { id } = await params;
  if (!UUID_PATTERN.test(id)) notFound();

  const query = await searchParams;
  const pageParam = Array.isArray(query.page) ? query.page[0] : query.page;
  const page = Number.parseInt(pageParam ?? "1", 10) || 1;

  const viewer = await getForumViewer();
  const [thread, navTopics] = await Promise.all([
    getForumThreadDetail(id, viewer?.registrationId ?? null, page),
    listActiveForumTopics(),
  ]);
  if (!thread) notFound();

  const opening = thread.openingPost;

  return (
    <ForumLayout
      viewer={viewer}
      topics={navTopics}
      activeTopicSlug={thread.topicSlug}
      masthead={FORUM_MASTHEAD}
    >
      <div className={styles.backRow}>
        <Link
          href={forumTopicPath(thread.topicSlug)}
          className={styles.backLink}
        >
          <ArrowLeft size={15} strokeWidth={2.2} aria-hidden="true" />
          Back to {thread.topicName}
        </Link>
      </div>

      <article className={styles.postCard}>
        <div className={styles.postMetaRow}>
          <Link
            href={forumTopicPath(thread.topicSlug)}
            className={styles.communityLink}
          >
            <TopicAvatar name={thread.topicName} />
            <span>{thread.topicName}</span>
          </Link>
          <span className={styles.feedDot} aria-hidden="true">
            ·
          </span>
          <span className={styles.postAuthorLine}>
            <AuthorAvatar label={thread.authorLabel} />
            {thread.authorLabel}
          </span>
          <span className={styles.feedDot} aria-hidden="true">
            ·
          </span>
          <span>{formatForumDate(thread.createdAt)}</span>
          {opening?.editedAt ? (
            <>
              <span className={styles.feedDot} aria-hidden="true">
                ·
              </span>
              <span>Edited {formatForumDate(opening.editedAt)}</span>
            </>
          ) : null}
          {thread.isLocked ? (
            <span className={styles.lockedTag}>
              <Lock size={11} strokeWidth={2.2} aria-hidden="true" />
              Locked
            </span>
          ) : null}
        </div>

        <h2 className={styles.postTitle}>{thread.title}</h2>

        {opening ? (
          opening.state === "visible" ? (
            <p className={styles.postBody}>{opening.body}</p>
          ) : (
            <p className={styles.postNotice}>
              {opening.state === "hidden"
                ? "The opening post was hidden by a moderator."
                : "The opening post was deleted by its author."}
            </p>
          )
        ) : (
          <p className={styles.postNotice}>
            The opening post is no longer available.
          </p>
        )}

        {opening ? (
          <ForumPostActions
            postId={opening.id}
            body={opening.body}
            authorLabelKind={opening.authorLabelKind}
            isOpening
            canEdit={opening.canEdit}
            canDelete={opening.canDelete}
            canReport={opening.canReport}
          />
        ) : null}

        <ForumThreadActions
          threadId={thread.id}
          title={thread.title}
          canEditTitle={thread.canEditTitle}
          canDelete={thread.canDelete}
        />
      </article>

      <section
        className={styles.commentsSection}
        aria-labelledby="thread-replies-title"
      >
        <div className={styles.commentsHeader}>
          <h3 id="thread-replies-title" className={styles.commentsTitle}>
            Replies
          </h3>
          <span className={styles.commentsCount}>
            {thread.totalReplies}{" "}
            {thread.totalReplies === 1 ? "reply" : "replies"}
          </span>
        </div>

        {!thread.signedIn ? (
          <div className={styles.signInPrompt}>
            <div>
              <p className={styles.promptTitle}>Want to join in?</p>
              <p className={styles.promptBody}>
                Sign in with the email from your retreat registration. You
                choose how your name appears on each post.
              </p>
            </div>
            <Link href={forumJoinPath()} className={styles.primaryButton}>
              Sign in to reply
            </Link>
          </div>
        ) : thread.isLocked ? (
          <div className={styles.lockedBanner}>
            <Lock
              size={14}
              strokeWidth={2.2}
              aria-hidden="true"
              style={{ display: "inline", marginRight: "var(--space-2)" }}
            />
            This thread is locked. You can still read it, but new replies are
            closed.
          </div>
        ) : thread.canPost ? (
          <div className={styles.composerPanel}>
            <h4 className={styles.composerTitle}>Add a reply</h4>
            <ForumComposer
              action={createForumReplyAction}
              mode="reply"
              threadId={thread.id}
              submitLabel="Post reply"
            />
          </div>
        ) : null}

        {thread.posts.length === 0 ? (
          <div className={styles.emptyState}>
            <span className={styles.emptyIcon} aria-hidden="true">
              <MessageCircle size={24} strokeWidth={1.8} />
            </span>
            <h4 className={styles.emptyTitle}>No replies yet</h4>
            <p className={styles.emptyBody}>
              Be the first to encourage, answer or ask a follow-up question.
            </p>
          </div>
        ) : (
          <ol className={styles.commentList}>
            {thread.posts.map((post) => (
              <li key={post.id} className={styles.comment}>
                <div className={styles.commentHeader}>
                  <AuthorAvatar label={post.authorLabel} />
                  <span className={styles.commentAuthor}>
                    {post.authorLabel}
                  </span>
                  <span className={styles.feedDot} aria-hidden="true">
                    ·
                  </span>
                  <span>{formatForumDate(post.createdAt)}</span>
                  {post.editedAt ? (
                    <>
                      <span className={styles.feedDot} aria-hidden="true">
                        ·
                      </span>
                      <span>Edited {formatForumDate(post.editedAt)}</span>
                    </>
                  ) : null}
                </div>

                {post.state === "visible" ? (
                  <p className={styles.commentBody}>{post.body}</p>
                ) : (
                  <p className={styles.commentNotice}>
                    {post.state === "hidden"
                      ? "This reply was hidden by a moderator."
                      : "This reply was deleted by its author."}
                  </p>
                )}

                <ForumPostActions
                  postId={post.id}
                  body={post.body}
                  authorLabelKind={post.authorLabelKind}
                  isOpening={false}
                  canEdit={post.canEdit}
                  canDelete={post.canDelete}
                  canReport={post.canReport}
                />
              </li>
            ))}
          </ol>
        )}

        <ForumPagination
          basePath={forumThreadPath(thread.id)}
          page={thread.page}
          pageCount={thread.pageCount}
        />
      </section>
    </ForumLayout>
  );
}
