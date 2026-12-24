"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Eye, EyeOff, Lock, Unlock } from "lucide-react";
import {
  setForumThreadHiddenAction,
  setForumThreadLockedAction,
} from "@/features/cms/actions/forum";
import { formatCmsDate } from "@/features/cms/format";
import ui from "@/features/cms/cms-ui.module.css";
import type { AdminForumThreadListItem } from "@/server/services/forum-moderation";
import styles from "./ForumModeration.module.css";

type ForumThreadsManagerProps = {
  basePath: string;
  threads: AdminForumThreadListItem[];
  filters: { status: "all" | "hidden" | "locked" | "reported"; q: string };
  page: number;
  pageCount: number;
  total: number;
};

const TABS = [
  { value: "all", label: "All threads" },
  { value: "reported", label: "Reported" },
  { value: "hidden", label: "Hidden" },
  { value: "locked", label: "Locked" },
] as const;

function pageHref(
  basePath: string,
  filters: { status: string; q: string },
  page: number,
): string {
  const params = new URLSearchParams();
  if (filters.status !== "all") params.set("status", filters.status);
  if (filters.q) params.set("q", filters.q);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return `${basePath}/forum${query ? `?${query}` : ""}`;
}

export default function ForumThreadsManager({
  basePath,
  threads,
  filters,
  page,
  pageCount,
  total,
}: ForumThreadsManagerProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const run = (work: () => Promise<{ ok: boolean; error?: string; message?: string }>) => {
    startTransition(async () => {
      const result = await work();
      if (!result.ok) window.alert(result.error ?? "Something went wrong.");
      router.refresh();
    });
  };

  return (
    <div className={ui.page}>
      <header className={ui.header}>
        <div className={ui.headerText}>
          <p className={ui.eyebrow}>Forum</p>
          <h1 className={ui.title}>Threads & posts</h1>
          <p className={ui.lead}>
            Review conversations, hide content from the public forum and lock
            threads when a discussion should stop. Author names and
            registration numbers stay internal to the CMS.
          </p>
        </div>
        <div className={ui.actions}>
          <Link
            href={`${basePath}/forum/reports`}
            className={`${ui.button} ${ui.secondary}`}
          >
            Reports
          </Link>
          <Link
            href={`${basePath}/forum/topics`}
            className={`${ui.button} ${ui.secondary}`}
          >
            Topics
          </Link>
        </div>
      </header>

      <div className={styles.toolbar}>
        <nav className={styles.tabs} aria-label="Thread filters">
          {TABS.map((tab) => {
            const active = filters.status === tab.value;
            return (
              <Link
                key={tab.value}
                href={pageHref(basePath, { status: tab.value, q: filters.q }, 1)}
                className={`${styles.tab} ${active ? styles.tabActive : ""}`}
                aria-current={active ? "page" : undefined}
              >
                {tab.label}
              </Link>
            );
          })}
        </nav>

        <form
          method="get"
          action={`${basePath}/forum`}
          className={styles.searchForm}
        >
          {filters.status !== "all" ? (
            <input type="hidden" name="status" value={filters.status} />
          ) : null}
          <label className={styles.srOnly} htmlFor="forum-thread-search">
            Search threads
          </label>
          <input
            id="forum-thread-search"
            type="search"
            name="q"
            className={ui.input}
            defaultValue={filters.q}
            placeholder="Search title, label or registrant"
          />
          <button type="submit" className={`${ui.button} ${ui.secondary}`}>
            Search
          </button>
        </form>
      </div>

      <p className={ui.muted}>
        <strong>{total}</strong> {total === 1 ? "thread" : "threads"} found.
      </p>

      {threads.length === 0 ? (
        <div className={ui.card}>
          <h2 className={ui.cardTitle}>No threads match these filters</h2>
          <p className={ui.muted}>
            Try another tab or clear the search to see every conversation.
          </p>
        </div>
      ) : (
        <div className={`${ui.card} ${styles.tableCard}`}>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col">Thread</th>
                  <th scope="col">Author</th>
                  <th scope="col">Status</th>
                  <th scope="col">Activity</th>
                  <th scope="col">
                    <span className={styles.srOnly}>Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {threads.map((thread) => (
                  <tr key={thread.id}>
                    <td>
                      <Link
                        href={`${basePath}/forum/${thread.id}`}
                        className={styles.primaryLink}
                      >
                        {thread.title}
                      </Link>
                      <p className={styles.rowMeta}>
                        {thread.topicName} · {thread.replyCount}{" "}
                        {thread.replyCount === 1 ? "reply" : "replies"}
                      </p>
                    </td>
                    <td>
                      <span className={styles.cellStrong}>
                        {thread.authorLabel}
                      </span>
                      <p className={styles.rowMeta}>
                        {thread.registeredName ?? "Registration removed"}
                        {thread.registrationNumber
                          ? ` · ${thread.registrationNumber}`
                          : ""}
                      </p>
                    </td>
                    <td>
                      <div className={styles.badges}>
                        {thread.isHidden ? (
                          <span className={`${ui.badge} ${ui.badgeDanger}`}>
                            Hidden
                          </span>
                        ) : null}
                        {thread.isLocked ? (
                          <span className={`${ui.badge} ${ui.badgeWarning}`}>
                            Locked
                          </span>
                        ) : null}
                        {thread.authorDeleted ? (
                          <span className={ui.badge}>Deleted by author</span>
                        ) : null}
                        {thread.openReports > 0 ? (
                          <span className={`${ui.badge} ${ui.badgeDanger}`}>
                            {thread.openReports} report
                            {thread.openReports === 1 ? "" : "s"}
                          </span>
                        ) : null}
                        {!thread.isHidden &&
                        !thread.isLocked &&
                        !thread.authorDeleted &&
                        thread.openReports === 0 ? (
                          <span className={`${ui.badge} ${ui.badgeSuccess}`}>
                            Visible
                          </span>
                        ) : null}
                      </div>
                    </td>
                    <td>
                      <span className={styles.cellMuted}>
                        {formatCmsDate(thread.lastActivityAt)}
                      </span>
                    </td>
                    <td>
                      <div className={styles.rowActions}>
                        <button
                          type="button"
                          className={`${ui.button} ${ui.secondary} ${ui.small}`}
                          disabled={pending}
                          title={
                            thread.isHidden ? "Restore thread" : "Hide thread"
                          }
                          onClick={() =>
                            run(() =>
                              setForumThreadHiddenAction({
                                threadId: thread.id,
                                isHidden: !thread.isHidden,
                              }),
                            )
                          }
                        >
                          {thread.isHidden ? (
                            <Eye size={14} aria-hidden="true" />
                          ) : (
                            <EyeOff size={14} aria-hidden="true" />
                          )}
                          {thread.isHidden ? "Show" : "Hide"}
                        </button>
                        <button
                          type="button"
                          className={`${ui.button} ${ui.secondary} ${ui.small}`}
                          disabled={pending}
                          title={thread.isLocked ? "Unlock thread" : "Lock thread"}
                          onClick={() =>
                            run(() =>
                              setForumThreadLockedAction({
                                threadId: thread.id,
                                isLocked: !thread.isLocked,
                              }),
                            )
                          }
                        >
                          {thread.isLocked ? (
                            <Unlock size={14} aria-hidden="true" />
                          ) : (
                            <Lock size={14} aria-hidden="true" />
                          )}
                          {thread.isLocked ? "Unlock" : "Lock"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {pageCount > 1 ? (
        <nav className={styles.pagination} aria-label="Pagination">
          {page > 1 ? (
            <Link
              href={pageHref(basePath, filters, page - 1)}
              className={`${ui.button} ${ui.secondary} ${ui.small}`}
            >
              Previous
            </Link>
          ) : (
            <span />
          )}
          <span className={ui.muted}>
            Page {page} of {pageCount}
          </span>
          {page < pageCount ? (
            <Link
              href={pageHref(basePath, filters, page + 1)}
              className={`${ui.button} ${ui.secondary} ${ui.small}`}
            >
              Next
            </Link>
          ) : (
            <span />
          )}
        </nav>
      ) : null}
    </div>
  );
}
