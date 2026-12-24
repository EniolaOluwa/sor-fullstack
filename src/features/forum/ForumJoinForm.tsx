"use client";

import { LoaderCircle, Mail } from "lucide-react";
import { useActionState } from "react";
import {
  confirmForumJoinAction,
  requestForumLoginLinkAction,
  type ForumFormState,
} from "./actions";
import styles from "./ForumJoin.module.css";

const idle: ForumFormState = { status: "idle", message: "" };

export function ForumJoinForm() {
  const [state, formAction, pending] = useActionState(
    requestForumLoginLinkAction,
    idle,
  );

  return (
    <form action={formAction} className={styles.form}>
      <label className={styles.field}>
        <span className={styles.label}>Email used for your registration</span>
        <input
          type="email"
          name="email"
          className={styles.input}
          placeholder="you@example.com"
          autoComplete="email"
          inputMode="email"
          maxLength={254}
          required
          disabled={pending}
        />
      </label>

      <div className={styles.trap} aria-hidden="true">
        <label htmlFor="forum-website">Leave this field empty</label>
        <input
          id="forum-website"
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <button type="submit" className={styles.submit} disabled={pending}>
        {pending ? (
          <LoaderCircle
            size={17}
            strokeWidth={2.2}
            aria-hidden="true"
            className={styles.spinner}
          />
        ) : (
          <Mail size={17} strokeWidth={2.2} aria-hidden="true" />
        )}
        {pending ? "Sending…" : "Email me a sign-in link"}
      </button>

      {state.status !== "idle" && state.message ? (
        <p
          className={state.status === "error" ? styles.error : styles.success}
          role={state.status === "error" ? "alert" : "status"}
        >
          {state.message}
        </p>
      ) : null}
    </form>
  );
}

export function ForumJoinConfirm({ token }: { token: string }) {
  const [state, formAction, pending] = useActionState(
    confirmForumJoinAction,
    idle,
  );

  return (
    <form action={formAction} className={styles.form}>
      <input type="hidden" name="token" value={token} />
      <button type="submit" className={styles.submit} disabled={pending}>
        {pending ? (
          <LoaderCircle
            size={17}
            strokeWidth={2.2}
            aria-hidden="true"
            className={styles.spinner}
          />
        ) : (
          <Mail size={17} strokeWidth={2.2} aria-hidden="true" />
        )}
        {pending ? "Signing in…" : "Continue to the forum"}
      </button>
      {state.status === "error" && state.message ? (
        <p className={styles.error} role="alert">
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
