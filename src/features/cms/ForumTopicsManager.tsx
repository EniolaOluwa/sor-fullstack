"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { ChevronDown, ChevronUp, Plus } from "lucide-react";
import {
  createForumTopicAction,
  moveForumTopicAction,
  setForumTopicArchivedAction,
  updateForumTopicAction,
} from "@/features/cms/actions/forum";
import ui from "@/features/cms/cms-ui.module.css";
import type { AdminForumTopic } from "@/server/services/forum-moderation";
import styles from "./ForumModeration.module.css";

type Notice = { kind: "success" | "error"; text: string } | null;

function TopicRow({
  topic,
  isFirst,
  isLast,
  onNotice,
}: {
  topic: AdminForumTopic;
  isFirst: boolean;
  isLast: boolean;
  onNotice: (notice: Notice) => void;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [name, setName] = useState(topic.name);
  const [description, setDescription] = useState(topic.description);

  const run = (
    work: () => Promise<
      { ok: true; message?: string } | { ok: false; error: string }
    >,
    onSuccess?: () => void,
  ) => {
    onNotice(null);
    startTransition(async () => {
      const result = await work();
      if (!result.ok) {
        onNotice({ kind: "error", text: result.error });
        return;
      }
      onNotice({ kind: "success", text: result.message ?? "Saved." });
      onSuccess?.();
      router.refresh();
    });
  };

  const dirty = name.trim() !== topic.name || description.trim() !== topic.description;

  return (
    <article className={`${ui.card} ${styles.topicCard}`}>
      <div className={styles.topicCardHead}>
        <div>
          <h2 className={styles.topicName}>{topic.name}</h2>
          <p className={styles.rowMeta}>
            /forum/topic/{topic.slug} · {topic.threadCount}{" "}
            {topic.threadCount === 1 ? "thread" : "threads"}
          </p>
        </div>
        <div className={styles.badges}>
          {topic.isArchived ? (
            <span className={`${ui.badge} ${ui.badgeWarning}`}>Archived</span>
          ) : (
            <span className={`${ui.badge} ${ui.badgeSuccess}`}>Active</span>
          )}
        </div>
      </div>

      <div className={styles.topicFields}>
        <label className={ui.field}>
          <span className={ui.label}>Name</span>
          <input
            type="text"
            className={ui.input}
            value={name}
            maxLength={48}
            disabled={pending}
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        <label className={ui.field}>
          <span className={ui.label}>Description</span>
          <input
            type="text"
            className={ui.input}
            value={description}
            maxLength={180}
            disabled={pending}
            onChange={(event) => setDescription(event.target.value)}
          />
        </label>
      </div>

      <div className={styles.topicActions}>
        <button
          type="button"
          className={`${ui.button} ${ui.primary} ${ui.small}`}
          disabled={pending || !dirty}
          onClick={() =>
            run(() =>
              updateForumTopicAction({
                topicId: topic.id,
                name,
                description,
              }),
            )
          }
        >
          {pending ? "Saving…" : "Save changes"}
        </button>

        <button
          type="button"
          className={`${ui.button} ${ui.secondary} ${ui.small}`}
          disabled={pending || isFirst}
          title="Move up"
          onClick={() =>
            run(() =>
              moveForumTopicAction({ topicId: topic.id, direction: "up" }),
            )
          }
        >
          <ChevronUp size={14} aria-hidden="true" />
          Move up
        </button>
        <button
          type="button"
          className={`${ui.button} ${ui.secondary} ${ui.small}`}
          disabled={pending || isLast}
          title="Move down"
          onClick={() =>
            run(() =>
              moveForumTopicAction({ topicId: topic.id, direction: "down" }),
            )
          }
        >
          <ChevronDown size={14} aria-hidden="true" />
          Move down
        </button>

        <button
          type="button"
          className={`${ui.button} ${ui.secondary} ${ui.small}`}
          disabled={pending}
          onClick={() =>
            run(() =>
              setForumTopicArchivedAction({
                topicId: topic.id,
                isArchived: !topic.isArchived,
              }),
            )
          }
        >
          {topic.isArchived ? "Restore topic" : "Archive topic"}
        </button>
      </div>
    </article>
  );
}

export default function ForumTopicsManager({
  basePath,
  topics,
}: {
  basePath: string;
  topics: AdminForumTopic[];
}) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [creating, startCreating] = useTransition();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [notice, setNotice] = useState<Notice>(null);

  const create = () => {
    setNotice(null);
    startCreating(async () => {
      const result = await createForumTopicAction({ name, description });
      if (!result.ok) {
        setNotice({ kind: "error", text: result.error });
        return;
      }
      setName("");
      setDescription("");
      setNotice({ kind: "success", text: result.message });
      formRef.current?.reset();
      router.refresh();
    });
  };

  return (
    <div className={ui.page}>
      <header className={ui.header}>
        <div className={ui.headerText}>
          <p className={ui.eyebrow}>Forum</p>
          <h1 className={ui.title}>Topics</h1>
          <p className={ui.lead}>
            Topics group threads on the public forum. Archived topics disappear
            from the new-thread form while their existing threads stay
            readable. Topic URLs never change when a name is edited.
          </p>
        </div>
        <div className={ui.actions}>
          <Link
            href={`${basePath}/forum`}
            className={`${ui.button} ${ui.secondary}`}
          >
            Threads
          </Link>
          <Link
            href={`${basePath}/forum/reports`}
            className={`${ui.button} ${ui.secondary}`}
          >
            Reports
          </Link>
        </div>
      </header>

      <section className={`${ui.card} ${styles.createTopicCard}`}>
        <div>
          <h2 className={ui.cardTitle}>Add a topic</h2>
          <p className={ui.muted}>
            Keep the list short so guests can quickly find the right place for
            a conversation.
          </p>
        </div>
        <form
          ref={formRef}
          className={styles.createTopicForm}
          onSubmit={(event) => {
            event.preventDefault();
            create();
          }}
        >
          <label className={ui.field}>
            <span className={ui.label}>Name</span>
            <input
              type="text"
              className={ui.input}
              value={name}
              maxLength={48}
              placeholder="e.g. Volunteering"
              required
              disabled={creating}
              onChange={(event) => setName(event.target.value)}
            />
          </label>
          <label className={ui.field}>
            <span className={ui.label}>Description</span>
            <input
              type="text"
              className={ui.input}
              value={description}
              maxLength={180}
              placeholder="What belongs in this topic?"
              disabled={creating}
              onChange={(event) => setDescription(event.target.value)}
            />
          </label>
          <button
            type="submit"
            className={`${ui.button} ${ui.primary}`}
            disabled={creating || name.trim().length < 2}
          >
            <Plus size={15} aria-hidden="true" />
            {creating ? "Adding…" : "Add topic"}
          </button>
        </form>
        {notice ? (
          <p
            className={`${ui.notice} ${
              notice.kind === "success" ? ui.noticeSuccess : ui.noticeError
            }`}
            role={notice.kind === "success" ? "status" : "alert"}
          >
            {notice.text}
          </p>
        ) : null}
      </section>

      <section aria-labelledby="forum-topics-list-title">
        <h2 id="forum-topics-list-title" className={styles.sectionTitle}>
          Topic order on the forum
        </h2>
        <div className={styles.topicList}>
          {topics.map((topic, index) => (
            <TopicRow
              key={topic.id}
              topic={topic}
              isFirst={index === 0}
              isLast={index === topics.length - 1}
              onNotice={setNotice}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
