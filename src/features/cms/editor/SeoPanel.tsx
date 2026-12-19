"use client";

import ui from "@/features/cms/cms-ui.module.css";
import {
  SEO_GUIDANCE,
  SEO_PAGE_PATHS,
} from "@/lib/website/seo";
import type { WebsiteDocKey } from "@/lib/website/schema";
import styles from "./SeoPanel.module.css";

type OtherDocMeta = {
  key: string;
  label: string;
  title: string;
  description: string;
};

type SeoPanelProps = {
  docKey: WebsiteDocKey;
  doc: unknown;
  otherMeta: OtherDocMeta[];
};

function collectCopy(value: unknown, parts: string[]) {
  if (typeof value === "string") {
    parts.push(value);
    return;
  }
  if (Array.isArray(value)) {
    for (const item of value) collectCopy(item, parts);
    return;
  }
  if (value && typeof value === "object") {
    for (const [key, item] of Object.entries(value)) {
      if (["publicId", "src", "href", "imagePosition"].includes(key)) continue;
      collectCopy(item, parts);
    }
  }
}

function lengthTone(
  length: number,
  min: number,
  max: number,
): "success" | "warning" | "danger" {
  if (length === 0) return "danger";
  if (length >= min && length <= max) return "success";
  return "warning";
}

export default function SeoPanel({
  docKey,
  doc,
  otherMeta,
}: SeoPanelProps) {
  const guidance = SEO_GUIDANCE[docKey];
  if (!guidance) return null;

  const root = doc as { meta?: { title?: unknown; description?: unknown } };
  const title = typeof root?.meta?.title === "string" ? root.meta.title : "";
  const description =
    typeof root?.meta?.description === "string" ? root.meta.description : "";

  const bodyParts: string[] = [];
  if (doc && typeof doc === "object" && !Array.isArray(doc)) {
    const rest = { ...(doc as Record<string, unknown>) };
    delete rest.meta;
    collectCopy(rest, bodyParts);
  }
  const haystack = `${title}\n${description}\n${bodyParts.join("\n")}`.toLowerCase();

  const titleLen = title.trim().length;
  const descLen = description.trim().length;
  const titleTone = lengthTone(titleLen, 30, 60);
  const descTone = lengthTone(descLen, 120, 160);

  const badgeClass = (tone: "success" | "warning" | "danger") =>
    tone === "success"
      ? ui.badgeSuccess
      : tone === "warning"
        ? ui.badgeWarning
        : ui.badgeDanger;

  const normalize = (value: string) => value.trim().toLowerCase();
  const duplicateTitle = otherMeta.find(
    (item) => normalize(item.title) !== "" && normalize(item.title) === normalize(title),
  );
  const duplicateDescription = otherMeta.find(
    (item) =>
      normalize(item.description) !== "" &&
      normalize(item.description) === normalize(description),
  );

  const path = SEO_PAGE_PATHS[docKey] ?? "/";

  return (
    <section
      className={`${ui.card} ${styles.panel}`}
      aria-labelledby="seo-panel-title"
    >
      <div className={styles.head}>
        <div>
          <p className={ui.eyebrow}>SEO &amp; answer engines</p>
          <h2 id="seo-panel-title" className={ui.cardTitle}>
            Search appearance for this page
          </h2>
        </div>
        <p className={`${ui.muted} ${styles.intent}`}>{guidance.intent}</p>
      </div>

      <div className={styles.grid}>
        <div className={styles.preview}>
          <p className={styles.label}>Search snippet preview</p>
          <p className={styles.url}>{path}</p>
          <p className={styles.serpTitle}>{title.trim() || "Page title"}</p>
          <p className={styles.serpDescription}>
            {description.trim() ||
              "Write a clear meta description that explains what this page offers."}
          </p>
          <div className={styles.counters}>
            <span className={`${ui.badge} ${badgeClass(titleTone)}`}>
              Title: {titleLen} chars · ideal 30–60
            </span>
            <span className={`${ui.badge} ${badgeClass(descTone)}`}>
              Description: {descLen} chars · ideal 120–160
            </span>
          </div>
        </div>

        <div className={styles.terms}>
          <p className={styles.label}>Target search terms</p>
          <ul className={styles.termList}>
            {guidance.terms.map((term) => {
              const found = haystack.includes(term.toLowerCase());
              return (
                <li
                  key={term}
                  className={found ? styles.found : styles.missing}
                >
                  <span aria-hidden="true">{found ? "✓" : "!"}</span>
                  {term}
                  <span className={styles.srOnly}>
                    {found ? " (appears in page copy)" : " (not found in page copy)"}
                  </span>
                </li>
              );
            })}
          </ul>
          <p className={ui.hint}>
            Cover these naturally in the title, description and body copy. A
            meta keywords tag is ignored by search engines; local rankings also
            depend on a verified address, service times and Google Business
            Profile.
          </p>
        </div>
      </div>

      {duplicateTitle || duplicateDescription ? (
        <p className={`${ui.notice} ${ui.noticeWarning}`} role="status">
          Duplicate metadata:{" "}
          {duplicateTitle ? `the title is also used on ${duplicateTitle.label}` : null}
          {duplicateTitle && duplicateDescription ? " and " : null}
          {duplicateDescription
            ? `the description is also used on ${duplicateDescription.label}`
            : null}
          . Give every page a unique title and description.
        </p>
      ) : null}
    </section>
  );
}
