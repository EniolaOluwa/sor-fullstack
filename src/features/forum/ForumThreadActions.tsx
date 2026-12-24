"use client";

import { Pencil, Trash2 } from "lucide-react";
import { useActionState, useState } from "react";
import {
  deleteForumThreadAction,
  updateForumThreadTitleAction,
  type ForumFormState,
} from "./actions";
import styles from "./Forum.module.css";

const idle: ForumFormState = { status: "idle", message: "" };

type ForumThreadActionsProps = {
  threadId: string;
  title: string;
  canEditTitle: boolean;
  canDelete: boolean;
};

export default function ForumThreadActions({
  threadId,
  title,
  canEditTitle,
  canDelete,
}: ForumThreadActionsProps) {
  const [editing, setEditing] = useState(false);
  const [titleState, titleAction, titlePending] = useActionState(
    updateForumThreadTitleAction,
    idle,
  );
  const [deleteState, deleteAction, deletePending] = useActionState(
    deleteForumThreadAction,
    idle,
  );

  if (!canEditTitle && !canDelete) return null;

  return (
    <div className={styles.threadActions}>
      {editing && canEditTitle ? (
        <form action={titleAction} className={styles.titleForm}>
          <input type="hidden" name="threadId" value={threadId} />
          <label className={styles.srOnly} htmlFor={`thread-title-${threadId}`}>
            Thread title
          </label>
          <input
            id={`thread-title-${threadId}`}
            type="text"
            name="title"
            className={styles.titleInput}
            defaultValue={title}
            minLength={5}
            maxLength={120}
            required
            disabled={titlePending}
          />
          <button
            type="submit"
            className={styles.smallButton}
            disabled={titlePending}
          >
            {titlePending ? "Saving…" : "Save title"}
          </button>
          <button
            type="button"
            className={styles.textButton}
            onClick={() => setEditing(false)}
            disabled={titlePending}
          >
            Cancel
          </button>
        </form>
      ) : (
        <div className={styles.postActions}>
          {canEditTitle ? (
            <button
              type="button"
              className={styles.textButton}
              onClick={() => setEditing(true)}
            >
              <Pencil size={14} strokeWidth={2} aria-hidden="true" />
              Edit title
            </button>
          ) : null}
          {canDelete ? (
            <form
              action={deleteAction}
              onSubmit={(event) => {
                if (
                  !window.confirm(
                    "Delete this thread? It will be removed from the public forum.",
                  )
                ) {
                  event.preventDefault();
                }
              }}
            >
              <input type="hidden" name="threadId" value={threadId} />
              <button
                type="submit"
                className={styles.textButtonDanger}
                disabled={deletePending}
              >
                <Trash2 size={14} strokeWidth={2} aria-hidden="true" />
                {deletePending ? "Deleting…" : "Delete thread"}
              </button>
            </form>
          ) : null}
        </div>
      )}

      {titleState.status === "error" && titleState.message ? (
        <p className={styles.inlineError} role="alert">
          {titleState.message}
        </p>
      ) : null}
      {titleState.status === "success" && titleState.message ? (
        <p className={styles.inlineSuccess} role="status">
          {titleState.message}
        </p>
      ) : null}
      {deleteState.status === "error" && deleteState.message ? (
        <p className={styles.inlineError} role="alert">
          {deleteState.message}
        </p>
      ) : null}
    </div>
  );
}
