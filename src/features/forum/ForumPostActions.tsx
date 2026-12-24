"use client";

import { Flag, Pencil, Trash2 } from "lucide-react";
import { useActionState, useState } from "react";
import type { ForumAuthorLabelKind } from "@/lib/forum/constants";
import {
  deleteForumPostAction,
  reportForumContentAction,
  updateForumPostAction,
  type ForumFormState,
} from "./actions";
import ForumComposer from "./ForumComposer";
import styles from "./Forum.module.css";

const idle: ForumFormState = { status: "idle", message: "" };

type ForumPostActionsProps = {
  postId: string;
  body: string;
  authorLabelKind: ForumAuthorLabelKind;
  isOpening: boolean;
  canEdit: boolean;
  canDelete: boolean;
  canReport: boolean;
};

export default function ForumPostActions({
  postId,
  body,
  authorLabelKind,
  isOpening,
  canEdit,
  canDelete,
  canReport,
}: ForumPostActionsProps) {
  const [editing, setEditing] = useState(false);
  const [deleteState, deleteAction, deletePending] = useActionState(
    deleteForumPostAction,
    idle,
  );
  const [reportState, reportAction, reportPending] = useActionState(
    reportForumContentAction,
    idle,
  );

  if (!canEdit && !canDelete && !canReport) return null;

  if (editing && canEdit) {
    return (
      <div className={styles.editPanel}>
        <ForumComposer
          action={updateForumPostAction}
          mode="edit"
          postId={postId}
          initialBody={body}
          initialLabelKind={authorLabelKind}
          submitLabel="Save changes"
          onCancel={() => setEditing(false)}
        />
      </div>
    );
  }

  return (
    <div className={styles.postActionArea}>
      <div className={styles.postActions}>
        {canEdit ? (
          <button
            type="button"
            className={styles.textButton}
            onClick={() => setEditing(true)}
          >
            <Pencil size={14} strokeWidth={2} aria-hidden="true" />
            Edit
          </button>
        ) : null}

        {canDelete ? (
          <form
            action={deleteAction}
            onSubmit={(event) => {
              if (
                !window.confirm(
                  isOpening
                    ? "Delete this thread? It will be removed from the public forum."
                    : "Delete this message? This cannot be undone.",
                )
              ) {
                event.preventDefault();
              }
            }}
          >
            <input type="hidden" name="postId" value={postId} />
            <button
              type="submit"
              className={styles.textButtonDanger}
              disabled={deletePending}
            >
              <Trash2 size={14} strokeWidth={2} aria-hidden="true" />
              {deletePending ? "Deleting…" : isOpening ? "Delete thread" : "Delete"}
            </button>
          </form>
        ) : null}

        {canReport ? (
          <details className={styles.reportDetails}>
            <summary className={styles.textButton}>
              <Flag size={14} strokeWidth={2} aria-hidden="true" />
              Report
            </summary>
            <form action={reportAction} className={styles.reportForm}>
              <input type="hidden" name="postId" value={postId} />
              <label className={styles.srOnly} htmlFor={`report-${postId}`}>
                What is wrong with this post?
              </label>
              <textarea
                id={`report-${postId}`}
                name="reason"
                className={styles.reportTextarea}
                placeholder="Tell the moderators what is wrong…"
                rows={2}
                minLength={3}
                maxLength={500}
                required
                disabled={reportPending}
              />
              <button
                type="submit"
                className={styles.smallButton}
                disabled={reportPending}
              >
                {reportPending ? "Sending…" : "Send report"}
              </button>
            </form>
          </details>
        ) : null}
      </div>

      {deleteState.status === "error" && deleteState.message ? (
        <p className={styles.inlineError} role="alert">
          {deleteState.message}
        </p>
      ) : null}
      {reportState.status !== "idle" && reportState.message ? (
        <p
          className={
            reportState.status === "error"
              ? styles.inlineError
              : styles.inlineSuccess
          }
          role={reportState.status === "error" ? "alert" : "status"}
        >
          {reportState.message}
        </p>
      ) : null}
    </div>
  );
}
