"use client";

import { useState } from "react";
import Image from "next/image";
import styles from "./admin.module.css";

/**
 * Video row content: thumbnail, duration and outbound link, plus a toggle
 * that reveals an inline player so admins can review without leaving the page.
 */
export default function InlineVideoPlayer({
  videoUrl,
  thumbUrl,
  durationLabel,
}: {
  videoUrl: string | null;
  thumbUrl: string | null;
  durationLabel: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className={styles.videoBlock}>
      <div className={styles.videoInfo}>
        {thumbUrl && videoUrl && (
          <a
            href={videoUrl}
            target="_blank"
            rel="noreferrer"
            className={styles.thumbLink}
          >
            <Image
              src={thumbUrl}
              alt=""
              width={120}
              height={68}
              className={styles.thumb}
            />
          </a>
        )}

        <span className={styles.duration}>{durationLabel}</span>

        {videoUrl && (
          <a
            href={videoUrl}
            target="_blank"
            rel="noreferrer"
            className={styles.videoLink}
          >
            Play ↗
          </a>
        )}

        {videoUrl && (
          <button
            type="button"
            className={styles.expandButton}
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
          >
            {open ? "Hide player" : "Watch here"}
          </button>
        )}
      </div>

      {open && videoUrl && (
        <video
          className={styles.inlineVideo}
          src={videoUrl}
          controls
          playsInline
          preload="metadata"
        />
      )}
    </div>
  );
}
