import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { restoreRevisionFormAction } from "@/features/cms/actions/content";
import ui from "@/features/cms/cms-ui.module.css";
import ConfirmSubmitButton from "@/features/cms/ConfirmSubmitButton";
import { formatCmsDate } from "@/features/cms/format";
import { cmsBasePath } from "@/lib/cms/constants";
import { countPlaceholders } from "@/lib/website/placeholders";
import { WEBSITE_DOCS } from "@/lib/website/registry";
import { isWebsiteDocKey } from "@/lib/website/schema";
import { listWebsiteRevisions } from "@/server/services/website-content";
import styles from "./page.module.css";

type PageProps = {
  params: Promise<{ key: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const instant = false;

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { key } = await params;
  if (!isWebsiteDocKey(key)) return { title: "Not found" };
  return { title: `${WEBSITE_DOCS[key].label} history` };
}

export default async function CmsContentHistoryPage({
  params,
  searchParams,
}: PageProps) {
  await connection();

  const { key } = await params;
  if (!isWebsiteDocKey(key)) notFound();

  const [revisions, query] = await Promise.all([
    listWebsiteRevisions(key),
    searchParams,
  ]);

  const definition = WEBSITE_DOCS[key];
  const basePath = cmsBasePath();
  const errorMessage =
    typeof query.error === "string" && query.error.trim() !== ""
      ? query.error
      : null;

  return (
    <div className={ui.page}>
      <header className={ui.header}>
        <div className={ui.headerText}>
          <p className={ui.eyebrow}>Revision history</p>
          <h1 className={ui.title}>{definition.label}</h1>
          <p className={ui.lead}>
            Every save publishes a new live revision. The last 20 snapshots are
            kept per document. Restoring a snapshot publishes it as a new
            revision — nothing is deleted.
          </p>
        </div>
        <div className={ui.actions}>
          <Link
            href={`${basePath}/content/${key}`}
            className={`${ui.button} ${ui.primary}`}
          >
            Back to editor
          </Link>
          <Link
            href={basePath}
            className={`${ui.button} ${ui.ghost}`}
          >
            Dashboard
          </Link>
        </div>
      </header>

      {errorMessage ? (
        <p className={`${ui.notice} ${ui.noticeError}`} role="alert">
          {errorMessage}
        </p>
      ) : null}

      {revisions.length === 0 ? (
        <div className={ui.card}>
          <h2 className={ui.cardTitle}>No revisions yet</h2>
          <p className={ui.muted}>
            Snapshot history appears here after the first CMS save or seed.
          </p>
        </div>
      ) : (
        <ol className={styles.list}>
          {revisions.map((revision, index) => {
            const placeholders = countPlaceholders(revision.content);
            return (
              <li key={revision.id} className={styles.item}>
                <article className={`${ui.card} ${styles.card}`}>
                  <div className={styles.head}>
                    <div>
                      <h2 className={styles.time}>
                        {formatCmsDate(revision.createdAt)}
                      </h2>
                      <p className={ui.muted}>
                        {revision.createdByName
                          ? `Published by ${revision.createdByName}`
                          : "System seed / unknown editor"}
                      </p>
                    </div>
                    <div className={styles.badges}>
                      {index === 0 ? (
                        <span className={`${ui.badge} ${ui.badgeSuccess}`}>
                          Current live version
                        </span>
                      ) : null}
                      {placeholders > 0 ? (
                        <span className={`${ui.badge} ${ui.badgeWarning}`}>
                          {placeholders} placeholder
                          {placeholders === 1 ? "" : "s"}
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <div className={styles.actions}>
                    {index === 0 ? (
                      <span className={ui.muted}>
                        This version is already live.
                      </span>
                    ) : (
                      <form action={restoreRevisionFormAction}>
                        <input type="hidden" name="pageKey" value={key} />
                        <input
                          type="hidden"
                          name="revisionId"
                          value={revision.id}
                        />
                        <ConfirmSubmitButton
                          className={`${ui.button} ${ui.secondary} ${ui.small}`}
                          confirmMessage="Publish this revision as the live version? The current content stays in history and can be restored later."
                        >
                          Restore this version
                        </ConfirmSubmitButton>
                      </form>
                    )}

                    <details className={styles.preview}>
                      <summary>Preview snapshot</summary>
                      <pre>{JSON.stringify(revision.content, null, 2)}</pre>
                    </details>
                  </div>
                </article>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
