"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Eye, EyeOff, Lock, Unlock } from "lucide-react";
import {
  moveForumThreadTopicAction,
  setForumPostHiddenAction,
  setForumThreadHiddenAction,
  setForumThreadLockedAction,
} from "@/features/cms/actions/forum";
import ui from "@/features/cms/cms-ui.module.css";
import styles from "./ForumModeration.module.css";

type TopicOption = { id: string; name: string };

export function ThreadModerationPanel({
  threadId,
  isLocked,
  isHidden,
  topicId,
  topics,
}: {
  threadId: string;
  isLocked: boolean;
  isHidden: boolean;
  topicId: string;
  topics: TopicOption[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [selectedTopic, setSelectedTopic] = useState(topicId);
  const [message, setMessage] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);

  const run = (
    work: () => Promise<
      { ok: true; message?: string } | { ok: false; error: string }
    >,
  ) => {
    setMessage(null);
    startTransition(async () => {
      const result = await work();
      if (!result.ok) {
        setMessage({ kind: "error", text: result.error });
      } else if (result.message) {
        setMessage({ kind: "success", text: result.message });
      }
      router.refresh();
    });
  };

  return (
    <div className={`${ui.card} ${styles.moderationPanel}`}>
      <div className={styles.moderationHead}>
        <h2 className={ui.cardTitle}>Moderation controls</h2>
        <div className={styles.badges}>
          <span
            className={`${ui.badge} ${
              isHidden ? ui.badgeDanger : ui.badgeSuccess
            }`}
          >
            {isHidden ? "Hidden from forum" : "Visible"}
          </span>
          {isLocked ? (
            <span className={`${ui.badge} ${ui.badgeWarning}`}>Locked</span>
          ) : (
            <span className={ui.badge}>Open for replies</span>
          )}
        </div>
      </div>

      <div className={styles.controlsRow}>
        <button
          type="button"
          className={`${ui.button} ${ui.secondary}`}
          disabled={pending}
          onClick={() =>
            run(() =>
              setForumThreadHiddenAction({
                threadId,
                isHidden: !isHidden,
              }),
            )
          }
        >
          {isHidden ? (
            <Eye size={15} aria-hidden="true" />
          ) : (
            <EyeOff size={15} aria-hidden="true" />
          )}
          {isHidden ? "Restore thread" : "Hide thread"}
        </button>

        <button
          type="button"
          className={`${ui.button} ${ui.secondary}`}
          disabled={pending}
          onClick={() =>
            run(() =>
              setForumThreadLockedAction({
                threadId,
                isLocked: !isLocked,
              }),
            )
          }
        >
          {isLocked ? (
            <Unlock size={15} aria-hidden="true" />
          ) : (
            <Lock size={15} aria-hidden="true" />
          )}
          {isLocked ? "Unlock replies" : "Lock replies"}
        </button>

        <div className={styles.moveForm}>
          <label className={ui.label} htmlFor="move-thread-topic">
            Topic
          </label>
          <select
            id="move-thread-topic"
            className={ui.select}
            value={selectedTopic}
            onChange={(event) => setSelectedTopic(event.target.value)}
            disabled={pending}
          >
            {topics.map((topic) => (
              <option key={topic.id} value={topic.id}>
                {topic.name}
                {topic.id === topicId ? " (current)" : ""}
              </option>
            ))}
          </select>
          <button
            type="button"
            className={`${ui.button} ${ui.primary}`}
            disabled={pending || selectedTopic === topicId}
            onClick={() =>
              run(() =>
                moveForumThreadTopicAction({ threadId, topicId: selectedTopic }),
              )
            }
          >
            {pending ? "Saving…" : "Move thread"}
          </button>
        </div>
      </div>

      {message ? (
        <p
          className={`${ui.notice} ${
            message.kind === "success" ? ui.noticeSuccess : ui.noticeError
          }`}
          role={message.kind === "success" ? "status" : "alert"}
        >
          {message.text}
        </p>
      ) : null}
    </div>
  );
}

export function PostModerationButton({
  postId,
  isHidden,
}: {
  postId: string;
  isHidden: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <div className={styles.postModeration}>
      <button
        type="button"
        className={`${ui.button} ${ui.secondary} ${ui.small}`}
        disabled={pending}
        onClick={() => {
          setError(null);
          startTransition(async () => {
            const result = await setForumPostHiddenAction({
              postId,
              isHidden: !isHidden,
            });
            if (!result.ok) setError(result.error);
            router.refresh();
          });
        }}
      >
        {isHidden ? (
          <Eye size={14} aria-hidden="true" />
        ) : (
          <EyeOff size={14} aria-hidden="true" />
        )}
        {pending ? "Saving…" : isHidden ? "Restore post" : "Hide post"}
      </button>
      {error ? (
        <p className={ui.errorText} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
