"use client";

import { LoaderCircle, Send } from "lucide-react";
import {
  useActionState,
  useEffect,
  useRef,
  type FormEvent,
} from "react";
import {
  FORUM_AUTHOR_LABEL_HELP,
  FORUM_AUTHOR_LABEL_OPTIONS,
  type ForumAuthorLabelKind,
} from "@/lib/forum/constants";
import type { ForumFormState } from "./actions";
import styles from "./ForumComposer.module.css";

type ForumComposerProps = {
  action: (
    state: ForumFormState,
    formData: FormData,
  ) => Promise<ForumFormState>;
  mode: "thread" | "reply" | "edit";
  threadId?: string;
  postId?: string;
  topics?: { id: string; name: string }[];
  initialTopicId?: string;
  initialBody?: string;
  initialLabelKind?: ForumAuthorLabelKind;
  submitLabel: string;
  onCancel?: () => void;
};

const initialState: ForumFormState = { status: "idle", message: "" };

export default function ForumComposer({
  action,
  mode,
  threadId,
  postId,
  topics = [],
  initialTopicId,
  initialBody = "",
  initialLabelKind = "registration_number",
  submitLabel,
  onCancel,
}: ForumComposerProps) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (mode === "reply" && state.status === "success") {
      formRef.current?.reset();
    }
  }, [mode, state]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    if (mode === "edit" && pending) event.preventDefault();
  };

  return (
    <form
      ref={formRef}
      action={formAction}
      className={styles.form}
      onSubmit={handleSubmit}
    >
      {mode === "thread" ? (
        <>
          <label className={styles.field}>
            <span className={styles.label}>Topic</span>
            <select
              name="topicId"
              className={styles.select}
              defaultValue={initialTopicId ?? topics[0]?.id ?? ""}
              required
              disabled={pending}
            >
              {topics.map((topic) => (
                <option key={topic.id} value={topic.id}>
                  {topic.name}
                </option>
              ))}
            </select>
          </label>

          <label className={styles.field}>
            <span className={styles.label}>Title</span>
            <input
              type="text"
              name="title"
              className={styles.input}
              placeholder="What would you like to talk about?"
              minLength={5}
              maxLength={120}
              autoComplete="off"
              required
              disabled={pending}
            />
          </label>
        </>
      ) : null}

      {mode === "reply" && threadId ? (
        <input type="hidden" name="threadId" value={threadId} />
      ) : null}
      {mode === "edit" && postId ? (
        <input type="hidden" name="postId" value={postId} />
      ) : null}

      <label className={styles.field}>
        <span className={styles.label}>
          {mode === "thread" ? "Message" : "Your reply"}
        </span>
        <textarea
          name="body"
          className={styles.textarea}
          defaultValue={initialBody}
          placeholder={
            mode === "thread"
              ? "Share the details, ask your question or start the conversation…"
              : "Add to the conversation…"
          }
          rows={mode === "edit" ? 6 : 5}
          maxLength={10000}
          required
          disabled={pending}
        />
      </label>

      <div className={styles.labelRow}>
        <label className={styles.field}>
          <span className={styles.label}>Show this post as</span>
          <select
            name="authorLabelKind"
            className={styles.select}
            defaultValue={initialLabelKind}
            disabled={pending}
          >
            {FORUM_AUTHOR_LABEL_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <p className={styles.help}>{FORUM_AUTHOR_LABEL_HELP}</p>
      </div>

      <div className={styles.footer}>
        <button
          type="submit"
          className={styles.submit}
          disabled={pending}
        >
          {pending ? (
            <LoaderCircle
              size={16}
              strokeWidth={2.2}
              aria-hidden="true"
              className={styles.spinner}
            />
          ) : (
            <Send size={15} strokeWidth={2.2} aria-hidden="true" />
          )}
          {pending ? "Posting…" : submitLabel}
        </button>

        {onCancel ? (
          <button
            type="button"
            className={styles.cancel}
            onClick={onCancel}
            disabled={pending}
          >
            Cancel
          </button>
        ) : null}
      </div>

      {state.status !== "idle" && state.message ? (
        <p
          className={
            state.status === "error" ? styles.error : styles.success
          }
          role={state.status === "error" ? "alert" : "status"}
        >
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
