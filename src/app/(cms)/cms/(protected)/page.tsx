import Link from "next/link";
import type { Metadata } from "next";
import { connection } from "next/server";
import { formatCmsDate } from "@/features/cms/format";
import ui from "@/features/cms/cms-ui.module.css";
import styles from "./page.module.css";
import { cmsBasePath } from "@/lib/cms/constants";
import { getCurrentCmsUser } from "@/server/cms/guards";
import { listNewsletterSubscribers } from "@/server/services/newsletter";
import {
  getWebsiteDocForEditor,
  listWebsiteDocSummaries,
} from "@/server/services/website-content";
import { listWebsiteMedia } from "@/server/services/website-media";

export const metadata: Metadata = {
  title: "Dashboard",
};

export const instant = false;

export default async function CmsDashboardPage() {
  await connection();

  const [docs, settings, media, subscribers, user] = await Promise.all([
    listWebsiteDocSummaries(),
    getWebsiteDocForEditor("settings"),
    listWebsiteMedia(),
    listNewsletterSubscribers(),
    getCurrentCmsUser(),
  ]);

  const basePath = cmsBasePath();
  const contentReady = Boolean(
    (settings.content as { contentReady?: boolean }).contentReady,
  );
  const totalPlaceholders = docs.reduce(
    (total, doc) => total + doc.placeholderCount,
    0,
  );
  const isOwner = user?.role === "owner";

  return (
    <div className={ui.page}>
      <header className={ui.header}>
        <div className={ui.headerText}>
          <p className={ui.eyebrow}>Overview</p>
          <h1 className={ui.title}>Website content</h1>
          <p className={ui.lead}>
            Edit the public DLCF Lugbe website. Saving publishes changes live and
            keeps a restorable history for every document.
          </p>
        </div>
        <div className={ui.actions}>
          <Link href={`${basePath}/media`} className={`${ui.button} ${ui.secondary}`}>
            Media library
          </Link>
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className={`${ui.button} ${ui.primary}`}
          >
            View website
          </a>
        </div>
      </header>

      <section
        className={`${ui.card} ${styles.launchCard} ${
          contentReady ? styles.launchReady : styles.launchBlocked
        }`}
        aria-label="Search indexing status"
      >
        <div className={styles.launchCopy}>
          <p className={ui.eyebrow}>Launch status</p>
          <h2 className={ui.cardTitle}>
            {contentReady
              ? "The website is open for search indexing"
              : "Search engines are currently blocked"}
          </h2>
          <p className={ui.muted}>
            {contentReady
              ? "Search and answer engines are allowed to index the public pages. Turn this off in Site settings if content still needs review."
              : totalPlaceholders > 0
                ? `There are ${totalPlaceholders} placeholder${totalPlaceholders === 1 ? "" : "s"} left on the website. Replace them, then turn on indexing from Site settings.`
                : "All placeholders are resolved. Review the pages, then turn on indexing from Site settings."}
          </p>
        </div>

        <div className={styles.launchActions}>
          <span
            className={`${ui.badge} ${
              contentReady ? ui.badgeSuccess : ui.badgeWarning
            }`}
          >
            {contentReady ? "Indexable" : "Noindex active"}
          </span>
          <Link
            href={`${basePath}/content/settings`}
            className={`${ui.button} ${ui.secondary}`}
          >
            {isOwner ? "Open site settings" : "View site settings"}
          </Link>
        </div>
      </section>

      <div className={styles.statsGrid}>
        <div className={ui.card}>
          <p className={styles.statLabel}>Content documents</p>
          <p className={styles.statValue}>{docs.length}</p>
          <p className={ui.muted}>Homepage, six subpages and site settings</p>
        </div>
        <div className={ui.card}>
          <p className={styles.statLabel}>Media library</p>
          <p className={styles.statValue}>{media.length}</p>
          <p className={ui.muted}>Images hosted on Cloudinary</p>
        </div>
        <div className={ui.card}>
          <p className={styles.statLabel}>Placeholders left</p>
          <p className={styles.statValue}>{totalPlaceholders}</p>
          <p className={ui.muted}>
            {isOwner
              ? `Newsletter subscribers: ${subscribers.length}`
              : "Unresolved [Add …] values across the site"}
          </p>
        </div>
      </div>

      <section className={styles.section} aria-labelledby="documents-title">
        <div className={styles.sectionHead}>
          <h2 id="documents-title" className={styles.sectionTitle}>
            Content
          </h2>
          <p className={ui.muted}>
            Select a document to edit. “View” opens the live public page.
          </p>
        </div>

        <div className={styles.docsGrid}>
          {docs.map((doc) => (
            <article key={doc.key} className={`${ui.card} ${styles.docCard}`}>
              <div className={styles.docHead}>
                <div>
                  <h3 className={styles.docTitle}>{doc.label}</h3>
                  <p className={ui.muted}>{doc.description}</p>
                </div>
                <div className={styles.docBadges}>
                  {!doc.exists ? (
                    <span className={`${ui.badge} ${ui.badgeDanger}`}>
                      Not seeded
                    </span>
                  ) : null}
                  {doc.placeholderCount > 0 ? (
                    <span className={`${ui.badge} ${ui.badgeWarning}`}>
                      {doc.placeholderCount} placeholder
                      {doc.placeholderCount === 1 ? "" : "s"}
                    </span>
                  ) : (
                    <span className={`${ui.badge} ${ui.badgeSuccess}`}>
                      No placeholders
                    </span>
                  )}
                </div>
              </div>

              <p className={styles.docMeta}>
                {doc.updatedAt
                  ? `Updated ${formatCmsDate(doc.updatedAt)}${
                      doc.updatedByName ? ` by ${doc.updatedByName}` : ""
                    }`
                  : "Using code defaults — has not been saved from the CMS yet"}
              </p>

              <div className={styles.docActions}>
                <Link
                  href={`${basePath}/content/${doc.key}`}
                  className={`${ui.button} ${ui.primary} ${ui.small}`}
                >
                  Edit {doc.label.toLowerCase()}
                </Link>
                {doc.publicPath ? (
                  <a
                    href={doc.publicPath}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${ui.button} ${ui.secondary} ${ui.small}`}
                  >
                    View page
                  </a>
                ) : null}
                <Link
                  href={`${basePath}/content/${doc.key}/history`}
                  className={`${ui.button} ${ui.ghost} ${ui.small}`}
                >
                  History
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
