"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import ui from "@/features/cms/cms-ui.module.css";
import {
  deleteMediaAction,
  updateMediaAltAction,
} from "@/features/cms/actions/media";
import { uploadWebsiteImage } from "@/features/cms/upload-image";
import type { WebsiteMediaItem } from "@/lib/website/media";
import styles from "./MediaLibrary.module.css";

type MediaLibraryProps = {
  initialMedia: WebsiteMediaItem[];
};

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function MediaCard({
  item,
  onDeleted,
}: {
  item: WebsiteMediaItem;
  onDeleted: (id: string) => void;
}) {
  const [alt, setAlt] = useState(item.alt);
  const [savedAlt, setSavedAlt] = useState(item.alt);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [busy, startTransition] = useTransition();

  const handleSaveAlt = () => {
    setError(null);
    setSaved(false);
    startTransition(async () => {
      const result = await updateMediaAltAction({ id: item.id, alt });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setSavedAlt(alt);
      setSaved(true);
    });
  };

  const handleDelete = () => {
    if (
      !window.confirm(
        "Delete this image from Cloudinary and the media library? Images used by current content or saved revisions cannot be deleted.",
      )
    ) {
      return;
    }
    setError(null);
    startTransition(async () => {
      const result = await deleteMediaAction({ id: item.id });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      onDeleted(item.id);
    });
  };

  const altDirty = alt !== savedAlt;

  return (
    <article className={`${ui.card} ${styles.card}`}>
      <div className={styles.thumb}>
        <Image
          src={item.secureUrl}
          alt={item.alt || "Library image"}
          fill
          sizes="(max-width: 760px) 90vw, 280px"
          className={styles.thumbImage}
        />
      </div>

      <div className={styles.meta}>
        <p className={styles.id} title={item.publicId}>
          {item.publicId}
        </p>
        <p className={styles.metaLine}>
          {item.width}×{item.height} · {item.format.toUpperCase()} ·{" "}
          {formatBytes(item.bytes)}
        </p>
      </div>

      <label className={ui.field}>
        <span className={ui.label}>Default alt text</span>
        <input
          type="text"
          className={ui.input}
          value={alt}
          disabled={busy}
          placeholder="Describe this image"
          onChange={(event) => {
            setAlt(event.target.value);
            setSaved(false);
            if (error) setError(null);
          }}
          onBlur={() => {
            if (altDirty && !busy) handleSaveAlt();
          }}
        />
      </label>

      {error ? (
        <p className={ui.errorText} role="alert">
          {error}
        </p>
      ) : null}

      <div className={styles.cardActions}>
        <button
          type="button"
          className={`${ui.button} ${ui.secondary} ${ui.small}`}
          disabled={busy || !altDirty}
          onClick={handleSaveAlt}
        >
          {saved && !altDirty ? "Alt text saved" : busy ? "Working…" : "Save alt text"}
        </button>
        <button
          type="button"
          className={`${ui.button} ${ui.danger} ${ui.small}`}
          disabled={busy}
          onClick={handleDelete}
        >
          Delete
        </button>
      </div>
    </article>
  );
}

export default function MediaLibrary({
  initialMedia,
}: MediaLibraryProps) {
  const router = useRouter();
  const [media, setMedia] = useState<WebsiteMediaItem[]>(initialMedia);
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFiles = async (files: File[]) => {
    if (files.length === 0) return;
    setUploading(true);
    setUploadMessage(null);
    setUploadError(null);

    const uploaded: WebsiteMediaItem[] = [];
    const failures: string[] = [];

    for (const file of files) {
      const result = await uploadWebsiteImage(file);
      if (result.ok) uploaded.push(result.media);
      else failures.push(`${file.name}: ${result.error}`);
    }

    if (uploaded.length > 0) {
      setMedia((previous) => [
        ...uploaded,
        ...previous.filter(
          (item) => !uploaded.some((upload) => upload.id === item.id),
        ),
      ]);
      setUploadMessage(
        `${uploaded.length} image${uploaded.length === 1 ? "" : "s"} uploaded to Cloudinary.`,
      );
    }
    if (failures.length > 0) setUploadError(failures.join(" "));
    setUploading(false);
    router.refresh();
  };

  return (
    <div className={ui.page}>
      <header className={ui.header}>
        <div className={ui.headerText}>
          <p className={ui.eyebrow}>Media</p>
          <h1 className={ui.title}>Media library</h1>
          <p className={ui.lead}>
            Images are uploaded straight to Cloudinary in the{" "}
            <code>dlcf-website/</code> folder. Choose them from any image field
            in the content editors. JPEG, PNG, WebP or AVIF, up to 10 MB.
          </p>
        </div>
        <div className={ui.actions}>
          <button
            type="button"
            className={`${ui.button} ${ui.secondary}`}
            disabled={uploading}
            onClick={() => router.refresh()}
          >
            Refresh list
          </button>
          <label className={`${ui.button} ${ui.primary} ${styles.uploadButton}`}>
            {uploading ? "Uploading…" : "Upload images"}
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,image/avif"
              disabled={uploading}
              className={styles.fileInput}
              onChange={(event) => {
                const files = event.target.files
                  ? Array.from(event.target.files)
                  : [];
                event.target.value = "";
                void handleFiles(files);
              }}
            />
          </label>
        </div>
      </header>

      {uploadMessage ? (
        <p className={`${ui.notice} ${ui.noticeSuccess}`} role="status">
          {uploadMessage}
        </p>
      ) : null}
      {uploadError ? (
        <p className={`${ui.notice} ${ui.noticeError}`} role="alert">
          {uploadError}
        </p>
      ) : null}

      {media.length === 0 ? (
        <div className={`${ui.card} ${styles.emptyCard}`}>
          <h2 className={ui.cardTitle}>No images yet</h2>
          <p className={ui.muted}>
            Upload the first image to start building the website media library.
          </p>
        </div>
      ) : (
        <div className={styles.grid}>
          {media.map((item) => (
            <MediaCard
              key={item.id}
              item={item}
              onDeleted={(id) =>
                setMedia((previous) =>
                  previous.filter((existing) => existing.id !== id),
                )
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
