"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { CheckCircle2 } from "lucide-react";
import { resolveForumReportAction } from "@/features/cms/actions/forum";
import { formatCmsDate } from "@/features/cms/format";
import ui from "@/features/cms/cms-ui.module.css";
import type { AdminForumReport } from "@/server/services/forum-moderation";
import styles from "./ForumModeration.module.css";

export default function ForumReportsManager({
  basePath,
  reports,
  status,
}: {
  basePath: string;
  reports: AdminForumReport[];
  status: "open" | "resolved";
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const resolve = (reportId: string) => {
    startTransition(async () => {
      const result = await resolveForumReportAction({ reportId });
      if (!result.ok) window.alert(result.error);
      router.refresh();
    });
  };

  return (
    <div className={ui.page}>
      <header className={ui.header}>
        <div className={ui.headerText}>
          <p className={ui.eyebrow}>Forum</p>
          <h1 className={ui.title}>Reports</h1>
          <p className={ui.lead}>
            Reports submitted by signed-in registrants. Review the thread,
            hide the post or thread if needed, then mark the report resolved.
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
            href={`${basePath}/forum/topics`}
            className={`${ui.button} ${ui.secondary}`}
          >
            Topics
          </Link>
        </div>
      </header>

      <nav className={styles.tabs} aria-label="Report filters">
        <Link
          href={`${basePath}/forum/reports`}
          className={`${styles.tab} ${status === "open" ? styles.tabActive : ""}`}
          aria-current={status === "open" ? "page" : undefined}
        >
          Open
        </Link>
        <Link
          href={`${basePath}/forum/reports?status=resolved`}
          className={`${styles.tab} ${
            status === "resolved" ? styles.tabActive : ""
          }`}
          aria-current={status === "resolved" ? "page" : undefined}
        >
          Resolved
        </Link>
      </nav>

      {reports.length === 0 ? (
        <div className={ui.card}>
          <h2 className={ui.cardTitle}>
            {status === "open" ? "No open reports" : "No resolved reports yet"}
          </h2>
          <p className={ui.muted}>
            {status === "open"
              ? "When a reader reports a thread or post, it will appear here."
              : "Reports you mark as resolved will be kept here for reference."}
          </p>
        </div>
      ) : (
        <div className={styles.reportList}>
          {reports.map((report) => (
            <article key={report.id} className={`${ui.card} ${styles.reportCard}`}>
              <div className={styles.reportHead}>
                <div>
                  <p className={styles.rowMeta}>
                    {report.postId ? "Reported post" : "Reported thread"} ·{" "}
                    {formatCmsDate(report.createdAt)}
                  </p>
                  <h2 className={styles.reportTitle}>{report.threadTitle}</h2>
                </div>
                <div className={styles.badges}>
                  {report.resolved ? (
                    <span className={`${ui.badge} ${ui.badgeSuccess}`}>
                      Resolved
                    </span>
                  ) : (
                    <span className={`${ui.badge} ${ui.badgeDanger}`}>
                      Open
                    </span>
                  )}
                </div>
              </div>

              {report.postBody ? (
                <blockquote className={styles.quotedPost}>
                  {report.postBody}
                </blockquote>
              ) : null}

              <div className={styles.reportReason}>
                <p className={styles.reportReasonLabel}>Reason given</p>
                <p>{report.reason}</p>
              </div>

              <p className={styles.rowMeta}>
                Target label: {report.targetAuthorLabel} · Reported by{" "}
                {report.reporterName ?? "a deleted registration"}
                {report.reporterRegistrationNumber
                  ? ` (${report.reporterRegistrationNumber})`
                  : ""}
              </p>

              <div className={styles.reportActions}>
                <Link
                  href={`${basePath}/forum/${report.threadId}`}
                  className={`${ui.button} ${ui.secondary} ${ui.small}`}
                >
                  Review thread
                </Link>
                {!report.resolved ? (
                  <button
                    type="button"
                    className={`${ui.button} ${ui.primary} ${ui.small}`}
                    disabled={pending}
                    onClick={() => resolve(report.id)}
                  >
                    <CheckCircle2 size={14} aria-hidden="true" />
                    {pending ? "Saving…" : "Mark resolved"}
                  </button>
                ) : (
                  <span className={ui.muted}>
                    Resolved {formatCmsDate(report.resolvedAt)}
                    {report.resolvedBy ? ` by ${report.resolvedBy}` : ""}
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
