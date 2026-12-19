"use client";

import { useActionState, useEffect, useRef } from "react";
import {
  changeCmsPasswordAction,
  updateCmsProfileAction,
  type CmsFormState,
} from "@/features/cms/actions/auth";
import ui from "@/features/cms/cms-ui.module.css";
import styles from "./AccountSettings.module.css";

type AccountSettingsProps = {
  user: { name: string; email: string; role: "owner" | "editor" };
};

const initialState: CmsFormState = { status: "idle", message: "" };

export default function AccountSettings({ user }: AccountSettingsProps) {
  const [profileState, profileAction, profilePending] = useActionState(
    updateCmsProfileAction,
    initialState,
  );
  const [passwordState, passwordAction, passwordPending] = useActionState(
    changeCmsPasswordAction,
    initialState,
  );
  const passwordFormRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (passwordState.status === "success") {
      passwordFormRef.current?.reset();
    }
  }, [passwordState]);

  return (
    <div className={ui.page}>
      <header className={ui.header}>
        <div className={ui.headerText}>
          <p className={ui.eyebrow}>Account</p>
          <h1 className={ui.title}>Your account</h1>
          <p className={ui.lead}>
            Update your display name or change your CMS password. These
            credentials only work for the website CMS.
          </p>
        </div>
      </header>

      <div className={styles.grid}>
        <section className={ui.card}>
          <h2 className={ui.cardTitle}>Profile</h2>
          <dl className={styles.details}>
            <div>
              <dt>Email</dt>
              <dd>{user.email}</dd>
            </div>
            <div>
              <dt>Role</dt>
              <dd>{user.role === "owner" ? "Owner" : "Editor"}</dd>
            </div>
          </dl>

          <form action={profileAction} className={styles.form}>
            <label className={ui.field}>
              <span className={ui.label}>Display name</span>
              <input
                type="text"
                name="name"
                className={ui.input}
                defaultValue={user.name}
                autoComplete="name"
                required
              />
            </label>

            {profileState.status !== "idle" ? (
              <p
                className={`${ui.notice} ${
                  profileState.status === "success"
                    ? ui.noticeSuccess
                    : ui.noticeError
                }`}
                role={profileState.status === "success" ? "status" : "alert"}
              >
                {profileState.message}
              </p>
            ) : null}

            <div className={ui.actions}>
              <button
                type="submit"
                className={`${ui.button} ${ui.primary}`}
                disabled={profilePending}
              >
                {profilePending ? "Saving…" : "Save profile"}
              </button>
            </div>
          </form>
        </section>

        <section className={ui.card}>
          <h2 className={ui.cardTitle}>Change password</h2>
          <p className={ui.muted}>
            Use at least 8 characters. After changing your password, keep it
            somewhere safe — owners can reset it from the Team page if needed.
          </p>

          <form
            ref={passwordFormRef}
            action={passwordAction}
            className={styles.form}
          >
            <label className={ui.field}>
              <span className={ui.label}>Current password</span>
              <input
                type="password"
                name="currentPassword"
                className={ui.input}
                autoComplete="current-password"
                required
              />
            </label>

            <label className={ui.field}>
              <span className={ui.label}>New password</span>
              <input
                type="password"
                name="newPassword"
                className={ui.input}
                autoComplete="new-password"
                minLength={8}
                required
              />
            </label>

            <label className={ui.field}>
              <span className={ui.label}>Confirm new password</span>
              <input
                type="password"
                name="confirmPassword"
                className={ui.input}
                autoComplete="new-password"
                minLength={8}
                required
              />
            </label>

            {passwordState.status !== "idle" ? (
              <p
                className={`${ui.notice} ${
                  passwordState.status === "success"
                    ? ui.noticeSuccess
                    : ui.noticeError
                }`}
                role={passwordState.status === "success" ? "status" : "alert"}
              >
                {passwordState.message}
              </p>
            ) : null}

            <div className={ui.actions}>
              <button
                type="submit"
                className={`${ui.button} ${ui.primary}`}
                disabled={passwordPending}
              >
                {passwordPending ? "Updating…" : "Change password"}
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
