"use client";

import Image from "next/image";
import { Search, Upload, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { WebsiteMediaItem } from "@/lib/website/media";
import { uploadWebsiteImage } from "../upload-image";
import { useEditorMedia } from "./media-context";
import styles from "./MediaPicker.module.css";

type MediaPickerProps = {
  onClose: () => void;
  onSelect: (media: WebsiteMediaItem) => void;
};

export default function MediaPicker({ onClose, onSelect }: MediaPickerProps) {
  const { media, onMediaCreated } = useEditorMedia();
  const [query, setQuery] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return media;
    return media.filter((item) =>
      `${item.alt} ${item.publicId}`.toLowerCase().includes(needle),
    );
  }, [media, query]);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    setError(null);
    const result = await uploadWebsiteImage(file);
    setUploading(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    onMediaCreated(result.media);
    onSelect(result.media);
    onClose();
  };

  return (
    <div
      className={styles.overlay}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="media-picker-title"
      >
        <header className={styles.head}>
          <div>
            <h2 id="media-picker-title" className={styles.title}>
              Choose an image
            </h2>
            <p className={styles.sub}>
              Select from the library or upload a new image to Cloudinary.
            </p>
          </div>
          <button
            type="button"
            className={styles.close}
            onClick={onClose}
            aria-label="Close image picker"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </header>

        <div className={styles.toolbar}>
          <label className={styles.search}>
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by alt text or Cloudinary ID"
              aria-label="Search images"
            />
          </label>

          <label
            className={`${styles.upload} ${uploading ? styles.uploadBusy : ""}`}
          >
            <Upload size={16} aria-hidden="true" />
            <span>{uploading ? "Uploading…" : "Upload new"}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              disabled={uploading}
              className={styles.fileInput}
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                void handleFile(file);
              }}
            />
          </label>
        </div>

        {error ? (
          <p className={styles.error} role="alert">
            {error}
          </p>
        ) : null}

        <div className={styles.gridWrap}>
          {filtered.length === 0 ? (
            <p className={styles.empty}>
              {media.length === 0
                ? "No images yet. Upload one to get started."
                : "No images match that search."}
            </p>
          ) : (
            <ul className={styles.grid}>
              {filtered.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className={styles.card}
                    onClick={() => {
                      onSelect(item);
                      onClose();
                    }}
                  >
                    <span className={styles.thumb}>
                      <Image
                        src={item.secureUrl}
                        alt={item.alt || "Library image"}
                        fill
                        sizes="(max-width: 720px) 45vw, 190px"
                        className={styles.thumbImage}
                      />
                    </span>
                    <span className={styles.meta}>
                      <span className={styles.alt}>
                        {item.alt || item.publicId.split("/").pop()}
                      </span>
                      <span className={styles.id}>
                        {item.width}×{item.height} ·{" "}
                        {item.publicId.split("/").pop()}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
