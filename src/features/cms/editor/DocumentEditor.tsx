"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useTransition } from "react";
import { saveWebsiteDocAction } from "@/features/cms/actions/content";
import ui from "@/features/cms/cms-ui.module.css";
import { formatCmsDate } from "@/features/cms/format";
import type { JsonSchema } from "@/lib/website/json-schema";
import type { WebsiteMediaItem } from "@/lib/website/media";
import type { WebsiteDocKey } from "@/lib/website/schema";
import {
  Field,
  ObjectFields,
  pathKeyOf,
  unwrapSchema,
  updateAtPath,
} from "./fields";
import { EditorMediaContext } from "./media-context";
import SeoPanel from "./SeoPanel";
import styles from "./DocumentEditor.module.css";

type Path = (string | number)[];

type Notice = {
  kind: "success" | "error" | "warning";
  message: string;
  conflict?: boolean;
};

type DocumentEditorProps = {
  docKey: WebsiteDocKey;
  docLabel: string;
  docDescription: string;
  publicPath: string | null;
  basePath: string;
  jsonSchema: JsonSchema;
  initialContent: unknown;
  initialUpdatedAt: string | null;
  initialUpdatedByName: string | null;
  initialMedia: WebsiteMediaItem[];
  canManageLaunch: boolean;
  initialNotice?: string | null;
  otherMeta: Array<{
    key: string;
    label: string;
    title: string;
    description: string;
  }>;
};

const TOP_LEVEL_LABELS: Record<string, string> = {
  meta: "Page metadata",
  hero: "Hero",
  brand: "Brand",
  contact: "Contact & service times",
  newsletter: "Newsletter",
  footer: "Footer",
  ticker: "Scrolling ticker",
  visit: "Visit section",
  message: "Latest message section",
  invitation: "Invitation section",
  events: "Events section",
  ministries: "Ministries section",
  expect: "What to expect",
  details: "Time & location copy",
  faq: "FAQ",
  who: "Who we are",
  values: "Values",
  dclm: "Deeper Life section",
  intro: "Intro",
  spotlights: "Ministry spotlights",
  beyond: "Resources",
  featured: "Featured message",
  archive: "Message archive",
  resources: "More teaching",
  recurring: "Weekly gatherings",
  upcoming: "Upcoming events",
  ways: "Ways to give",
  why: "Why we give",
  help: "Giving help",
  cta: "Closing call to action",
  contentReady: "Search indexing",
};

const SECTION_HINTS: Record<string, string> = {
  meta: "Used for the browser tab title and search result description.",
  contentReady:
    "When this is off, every public page sends noindex. Turn it on only when the site is ready for search and answer engines.",
};

function sectionTitle(key: string): string {
  if (TOP_LEVEL_LABELS[key]) return TOP_LEVEL_LABELS[key];
  const words = key
    .replace(/_/g, " ")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export default function DocumentEditor({
  docKey,
  docLabel,
  docDescription,
  publicPath,
  basePath,
  jsonSchema,
  initialContent,
  initialUpdatedAt,
  initialUpdatedByName,
  initialMedia,
  canManageLaunch,
  initialNotice,
  otherMeta,
}: DocumentEditorProps) {
  const [doc, setDoc] = useState<unknown>(initialContent);
  const [baseline, setBaseline] = useState(() => JSON.stringify(initialContent));
  const [updatedAt, setUpdatedAt] = useState(initialUpdatedAt);
  const [updatedByName, setUpdatedByName] = useState(initialUpdatedByName);
  const [media, setMedia] = useState<WebsiteMediaItem[]>(initialMedia);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState<Notice | null>(
    initialNotice ? { kind: "success", message: initialNotice } : null,
  );
  const [pending, startTransition] = useTransition();

  const dirty = JSON.stringify(doc) !== baseline;
  const errorCount = Object.keys(errors).length;

  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  const handleChange = (path: Path, nextValue: unknown) => {
    setDoc((previous: unknown) => updateAtPath(previous, path, nextValue));
    const changedKey = pathKeyOf(path);
    setErrors((previous) => {
      let changed = false;
      const next = { ...previous };
      for (const key of Object.keys(next)) {
        if (
          key === changedKey ||
          key.startsWith(`${changedKey}.`) ||
          changedKey.startsWith(`${key}.`)
        ) {
          delete next[key];
          changed = true;
        }
      }
      return changed ? next : previous;
    });
    if (notice?.kind === "success") setNotice(null);
  };

  const handleDiscard = () => {
    if (!window.confirm("Discard all unsaved changes?")) return;
    setDoc(JSON.parse(baseline));
    setErrors({});
    setNotice(null);
  };

  const handleSave = () => {
    if (pending || !dirty) return;
    const contentToSave = doc;
    const baselineAfterSave = JSON.stringify(contentToSave);
    startTransition(async () => {
      setNotice(null);
      const result = await saveWebsiteDocAction({
        key: docKey,
        content: contentToSave,
        baseUpdatedAt: updatedAt,
      });

      if (!result.ok) {
        if (result.kind === "validation") {
          setErrors(result.fieldErrors ?? {});
        }
        setNotice({
          kind: result.kind === "conflict" ? "warning" : "error",
          message: result.message,
          conflict: result.kind === "conflict",
        });
        return;
      }

      setErrors({});
      setBaseline(baselineAfterSave);
      setUpdatedAt(result.updatedAt);
      setUpdatedByName(result.updatedByName);
      setNotice({ kind: "success", message: result.message });
    });
  };

  const mediaContextValue = useMemo(
    () => ({
      media,
      onMediaCreated: (item: WebsiteMediaItem) =>
        setMedia((previous) => [
          item,
          ...previous.filter((existing) => existing.id !== item.id),
        ]),
    }),
    [media],
  );

  const rootProperties = jsonSchema.properties ?? {};
  const rootObject =
    doc && typeof doc === "object" && !Array.isArray(doc)
      ? (doc as Record<string, unknown>)
      : {};

  const visibleSections = Object.entries(rootProperties).filter(
    ([key]) => canManageLaunch || key !== "contentReady",
  );

  const noticeClass = [
    ui.notice,
    notice?.kind === "success"
      ? ui.noticeSuccess
      : notice?.kind === "warning"
        ? ui.noticeWarning
        : notice
          ? ui.noticeError
          : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <EditorMediaContext.Provider value={mediaContextValue}>
      <div className={ui.page}>
        <header className={ui.header}>
          <div className={ui.headerText}>
            <p className={ui.eyebrow}>Content</p>
            <h1 className={ui.title}>{docLabel}</h1>
            <p className={ui.lead}>{docDescription}</p>
          </div>
          <div className={ui.actions}>
            {publicPath ? (
              <a
                href={publicPath}
                target="_blank"
                rel="noopener noreferrer"
                className={`${ui.button} ${ui.secondary}`}
              >
                View page
              </a>
            ) : null}
            <Link
              href={`${basePath}/content/${docKey}/history`}
              className={`${ui.button} ${ui.secondary}`}
            >
              History
            </Link>
            <Link
              href={`${basePath}/media`}
              className={`${ui.button} ${ui.ghost}`}
            >
              Media library
            </Link>
          </div>
        </header>

        <div className={styles.metaBar}>
          <span
            className={`${ui.badge} ${
              dirty ? ui.badgeWarning : ui.badgeSuccess
            }`}
          >
            {dirty ? "Unsaved changes" : "All changes saved"}
          </span>
          <span className={ui.muted}>
            {updatedAt
              ? `Last published ${formatCmsDate(updatedAt)}${
                  updatedByName ? ` by ${updatedByName}` : ""
                }`
              : "Not published from the CMS yet — showing code defaults"}
          </span>
        </div>

        <SeoPanel docKey={docKey} doc={doc} otherMeta={otherMeta} />

        <form
          className={styles.form}
          onSubmit={(event) => {
            event.preventDefault();
            handleSave();
          }}
        >
          {visibleSections.map(([key, propertySchema]) => {
            const { core } = unwrapSchema(propertySchema);
            const isGroup =
              Boolean(core.properties) &&
              !("src" in (core.properties ?? {}) && "alt" in (core.properties ?? {}));
            const hint = SECTION_HINTS[key];
            const error = errors[key];

            return (
              <section
                key={key}
                className={styles.sectionCard}
                aria-labelledby={`section-${key}`}
              >
                <header className={styles.sectionHead}>
                  <h2
                    id={`section-${key}`}
                    className={styles.sectionTitle}
                  >
                    {sectionTitle(key)}
                  </h2>
                  {hint && isGroup ? (
                    <p className={styles.sectionHint}>{hint}</p>
                  ) : null}
                </header>

                {isGroup ? (
                  <ObjectFields
                    schema={core}
                    value={rootObject[key]}
                    path={[key]}
                    onChange={(next) => handleChange([key], next)}
                    errors={errors}
                    disabled={pending}
                  />
                ) : (
                  <Field
                    schema={propertySchema}
                    value={rootObject[key]}
                    path={[key]}
                    onChange={(next) => handleChange([key], next)}
                    errors={errors}
                    disabled={pending}
                    hint={hint}
                  />
                )}

                {error ? (
                  <p className={styles.sectionError} role="alert">
                    {error}
                  </p>
                ) : null}
              </section>
            );
          })}

          <div className={styles.saveBar}>
            {notice ? (
              <div
                className={noticeClass}
                role={notice.kind === "success" ? "status" : "alert"}
              >
                <span>{notice.message}</span>
                {notice.conflict ? (
                  <button
                    type="button"
                    className={`${ui.button} ${ui.secondary} ${ui.small}`}
                    onClick={() => window.location.reload()}
                  >
                    Reload editor
                  </button>
                ) : null}
              </div>
            ) : null}

            {errorCount > 0 ? (
              <p className={styles.errorSummary}>
                {errorCount} field{errorCount === 1 ? "" : "s"} need
                {errorCount === 1 ? "s" : ""} attention before this can be
                saved.
              </p>
            ) : null}

            <div className={styles.saveBarRow}>
              <p className={styles.saveStatus}>
                {pending
                  ? "Publishing changes…"
                  : dirty
                    ? "Saving publishes these changes live on the website."
                    : "Everything on this document is up to date."}
              </p>
              <div className={styles.saveActions}>
                {dirty ? (
                  <button
                    type="button"
                    className={`${ui.button} ${ui.ghost}`}
                    disabled={pending}
                    onClick={handleDiscard}
                  >
                    Discard
                  </button>
                ) : null}
                <button
                  type="submit"
                  className={`${ui.button} ${ui.primary}`}
                  disabled={pending || !dirty}
                >
                  {pending ? "Saving…" : "Save & publish"}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </EditorMediaContext.Provider>
  );
}
