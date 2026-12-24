"use client";

import { useMemo, useState, useTransition } from "react";
import ui from "@/features/cms/cms-ui.module.css";
import {
  deleteSubscriberAction,
  exportSubscribersCsvAction,
} from "@/features/cms/actions/subscribers";
import { formatCmsDate } from "@/features/cms/format";
import type { NewsletterSubscriberRecord } from "@/server/services/newsletter";
import styles from "./SubscribersManager.module.css";

type SubscribersManagerProps = {
  initialSubscribers: NewsletterSubscriberRecord[];
};

export default function SubscribersManager({
  initialSubscribers,
}: SubscribersManagerProps) {
  const [subscribers, setSubscribers] =
    useState<NewsletterSubscriberRecord[]>(initialSubscribers);
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [exporting, startExport] = useTransition();
  const [, startDelete] = useTransition();

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return subscribers;
    return subscribers.filter((subscriber) =>
      subscriber.email.toLowerCase().includes(needle),
    );
  }, [query, subscribers]);

  const handleExport = () => {
    setNotice(null);
    startExport(async () => {
      const result = await exportSubscribersCsvAction();
      if (!result.ok) {
        setNotice({ kind: "error", text: result.error });
        return;
      }
      const blob = new Blob([result.csv], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = result.filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setNotice({
        kind: "success",
        text: `Exported ${result.count} subscriber${result.count === 1 ? "" : "s"} as CSV.`,
      });
    });
  };

  const handleDelete = (subscriber: NewsletterSubscriberRecord) => {
    if (
      !window.confirm(
        `Remove ${subscriber.email} from the newsletter list? This cannot be undone.`,
      )
    ) {
      return;
    }
    setNotice(null);
    setBusyId(subscriber.id);
    startDelete(async () => {
      const result = await deleteSubscriberAction({ id: subscriber.id });
      setBusyId(null);
      if (!result.ok) {
        setNotice({ kind: "error", text: result.error });
        return;
      }
      setSubscribers((previous) =>
        previous.filter((item) => item.id !== subscriber.id),
      );
      setNotice({ kind: "success", text: `${subscriber.email} was removed.` });
    });
  };

  return (
    <div className={ui.page}>
      <header className={ui.header}>
        <div className={ui.headerText}>
          <p className={ui.eyebrow}>Owner only</p>
          <h1 className={ui.title}>Newsletter subscribers</h1>
          <p className={ui.lead}>
            Email addresses collected from the homepage newsletter form. Only
            the normalized email and signup time are stored. Export the CSV to
            import subscribers into your email tool.
          </p>
        </div>
        <div className={ui.actions}>
          <button
            type="button"
            className={`${ui.button} ${ui.primary}`}
            disabled={exporting || subscribers.length === 0}
            onClick={handleExport}
          >
            {exporting ? "Exporting…" : "Export CSV"}
          </button>
        </div>
      </header>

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

      <div className={styles.summaryRow}>
        <p className={styles.count}>
          <strong>{subscribers.length}</strong> total subscriber
          {subscribers.length === 1 ? "" : "s"}
        </p>
        <label className={styles.search}>
          <span className={styles.searchLabel}>Search</span>
          <input
            type="search"
            className={ui.input}
            value={query}
            placeholder="Filter by email"
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
      </div>

      {subscribers.length === 0 ? (
        <div className={ui.card}>
          <h2 className={ui.cardTitle}>No subscribers yet</h2>
          <p className={ui.muted}>
            Signups from the homepage newsletter form will appear here.
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className={ui.card}>
          <p className={ui.muted}>No subscribers match “{query}”.</p>
        </div>
      ) : (
        <div className={`${ui.card} ${styles.tableCard}`}>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col">Email</th>
                  <th scope="col">Subscribed</th>
                  <th scope="col">
                    <span className={styles.srOnly}>Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((subscriber) => (
                  <tr key={subscriber.id}>
                    <td className={styles.email}>{subscriber.email}</td>
                    <td className={styles.date}>
                      {formatCmsDate(subscriber.createdAt)}
                    </td>
                    <td className={styles.rowActions}>
                      <button
                        type="button"
                        className={`${ui.button} ${ui.danger} ${ui.small}`}
                        disabled={busyId === subscriber.id}
                        onClick={() => handleDelete(subscriber)}
                      >
                        {busyId === subscriber.id ? "Removing…" : "Remove"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
