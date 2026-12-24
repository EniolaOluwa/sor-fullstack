"use client";

import { useRef, useState, useTransition, type FormEvent } from "react";
import {
  createCmsEditorAction,
  resetCmsUserPasswordAction,
  setCmsUserActiveAction,
} from "@/features/cms/actions/team";
import { formatCmsDate } from "@/features/cms/format";
import ui from "@/features/cms/cms-ui.module.css";
import styles from "./TeamManager.module.css";

export type TeamUser = {
  id: string;
  name: string;
  email: string;
  role: "owner" | "editor";
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
};

function generatePassword(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join("");
}

function TeamUserRow({
  user,
  isSelf,
  onUpdated,
}: {
  user: TeamUser;
  isSelf: boolean;
  onUpdated: (user: TeamUser) => void;
}) {
  const [busy, startTransition] = useTransition();
  const [message, setMessage] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);
  const [newPassword, setNewPassword] = useState("");

  const toggleActive = () => {
    setMessage(null);
    startTransition(async () => {
      const result = await setCmsUserActiveAction({
        id: user.id,
        isActive: !user.isActive,
      });
      if (result.ok) {
        onUpdated({ ...user, isActive: !user.isActive });
      } else {
        setMessage({ kind: "error", text: result.error });
      }
    });
  };

  const resetPassword = () => {
    if (newPassword.length < 8) {
      setMessage({ kind: "error", text: "Use at least 8 characters." });
      return;
    }
    setMessage(null);
    startTransition(async () => {
      const result = await resetCmsUserPasswordAction({
        id: user.id,
        password: newPassword,
      });
      if (result.ok) {
        setNewPassword("");
        setMessage({
          kind: "success",
          text: "Temporary password updated. Share it with the editor directly.",
        });
      } else {
        setMessage({ kind: "error", text: result.error });
      }
    });
  };

  return (
    <article className={`${ui.card} ${styles.userCard}`}>
      <div className={styles.userHead}>
        <div className={styles.userIdentity}>
          <h3 className={styles.userName}>
            {user.name}
            {isSelf ? <span className={ui.muted}> (you)</span> : null}
          </h3>
          <p className={styles.userEmail}>{user.email}</p>
        </div>
        <div className={styles.badges}>
          <span className={ui.badge}>
            {user.role === "owner" ? "Owner" : "Editor"}
          </span>
          <span
            className={`${ui.badge} ${
              user.isActive ? ui.badgeSuccess : ui.badgeDanger
            }`}
          >
            {user.isActive ? "Active" : "Disabled"}
          </span>
        </div>
      </div>

      <p className={styles.meta}>
        Added {formatCmsDate(user.createdAt)} ·{" "}
        {user.lastLoginAt
          ? `Last sign-in ${formatCmsDate(user.lastLoginAt)}`
          : "No sign-ins yet"}
      </p>

      <div className={styles.controls}>
        <button
          type="button"
          className={`${ui.button} ${ui.secondary} ${ui.small}`}
          disabled={busy || (isSelf && user.isActive)}
          title={
            isSelf && user.isActive
              ? "You cannot disable your own account."
              : undefined
          }
          onClick={toggleActive}
        >
          {user.isActive ? "Disable account" : "Enable account"}
        </button>

        <div className={styles.resetRow}>
          <input
            type="text"
            className={ui.input}
            value={newPassword}
            disabled={busy}
            placeholder="New temp password (8+ chars)"
            autoComplete="off"
            aria-label={`New temporary password for ${user.name}`}
            onChange={(event) => setNewPassword(event.target.value)}
          />
          <button
            type="button"
            className={`${ui.button} ${ui.secondary} ${ui.small}`}
            disabled={busy || newPassword.length < 8}
            onClick={resetPassword}
          >
            Reset password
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
    </article>
  );
}

type TeamManagerProps = {
  initialUsers: TeamUser[];
  currentUserId: string;
};

export default function TeamManager({
  initialUsers,
  currentUserId,
}: TeamManagerProps) {
  const [users, setUsers] = useState<TeamUser[]>(initialUsers);
  const [password, setPassword] = useState("");
  const [creating, startCreating] = useTransition();
  const [createNotice, setCreateNotice] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);
  const createFormRef = useRef<HTMLFormElement>(null);

  const handleCreate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setCreateNotice(null);
    startCreating(async () => {
      const result = await createCmsEditorAction(formData);
      if (!result.ok) {
        setCreateNotice({ kind: "error", text: result.message });
        return;
      }
      setUsers((previous) => [...previous, result.user]);
      createFormRef.current?.reset();
      setPassword("");
      setCreateNotice({ kind: "success", text: result.message });
    });
  };

  return (
    <div className={ui.page}>
      <header className={ui.header}>
        <div className={ui.headerText}>
          <p className={ui.eyebrow}>Team</p>
          <h1 className={ui.title}>CMS accounts</h1>
          <p className={ui.lead}>
            CMS accounts are separate from the Sound of Revival admin. Owners
            can create editor accounts, disable access and reset passwords.
          </p>
        </div>
      </header>

      <section className={`${ui.card} ${styles.createCard}`}>
        <div>
          <h2 className={ui.cardTitle}>Add an editor</h2>
          <p className={ui.muted}>
            Editors can edit all website content and upload media. They cannot
            manage accounts, view subscribers or change the search-indexing
            switch.
          </p>
        </div>

        <form
          ref={createFormRef}
          onSubmit={handleCreate}
          className={styles.createForm}
        >
          <label className={ui.field}>
            <span className={ui.label}>Name</span>
            <input
              type="text"
              name="name"
              className={ui.input}
              autoComplete="off"
              required
            />
          </label>

          <label className={ui.field}>
            <span className={ui.label}>Email</span>
            <input
              type="email"
              name="email"
              className={ui.input}
              autoComplete="off"
              required
            />
          </label>

          <label className={ui.field}>
            <span className={ui.label}>Temporary password</span>
            <div className={styles.passwordRow}>
              <input
                type="text"
                name="password"
                className={ui.input}
                value={password}
                minLength={8}
                autoComplete="off"
                required
                onChange={(event) => setPassword(event.target.value)}
              />
              <button
                type="button"
                className={`${ui.button} ${ui.secondary}`}
                onClick={() => setPassword(generatePassword())}
              >
                Generate
              </button>
            </div>
            <span className={ui.hint}>
              Minimum 8 characters. Share it with the editor directly; they can
              change it from their Account page.
            </span>
          </label>

          {createNotice ? (
            <p
              className={`${ui.notice} ${
                createNotice.kind === "success"
                  ? ui.noticeSuccess
                  : ui.noticeError
              }`}
              role={createNotice.kind === "success" ? "status" : "alert"}
            >
              {createNotice.text}
            </p>
          ) : null}

          <div className={ui.actions}>
            <button
              type="submit"
              className={`${ui.button} ${ui.primary}`}
              disabled={creating}
            >
              {creating ? "Creating…" : "Create editor account"}
            </button>
          </div>
        </form>
      </section>

      <section className={styles.listSection} aria-labelledby="accounts-title">
        <h2 id="accounts-title" className={styles.sectionTitle}>
          Accounts ({users.length})
        </h2>
        <div className={styles.list}>
          {users.map((user) => (
            <TeamUserRow
              key={user.id}
              user={user}
              isSelf={user.id === currentUserId}
              onUpdated={(updated) =>
                setUsers((previous) =>
                  previous.map((item) =>
                    item.id === updated.id ? updated : item,
                  ),
                )
              }
            />
          ))}
        </div>
      </section>
    </div>
  );
}
