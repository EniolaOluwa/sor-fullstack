"use client";

import Image from "next/image";
import Link from "next/link";
import { Play } from "lucide-react";
import { useState } from "react";
import styles from "./VideoFacade.module.css";

type VideoFacadeProps = {
  videoId: string | null;
  eyebrow: string;
  title: string;
  poster: string;
  posterAlt: string;
  watchUrl: string;
};

/**
 * Click-to-play video card. With a YouTube id, the poster swaps to a
 * privacy-enhanced embed on click. Without one, the card is a single link to
 * the configured message destination — no fake player.
 */
export default function VideoFacade({
  videoId,
  eyebrow,
  title,
  poster,
  posterAlt,
  watchUrl,
}: VideoFacadeProps) {
  const [playing, setPlaying] = useState(false);

  if (playing && videoId) {
    return (
      <div className={styles.player}>
        <iframe
          className={styles.frame}
          src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?autoplay=1&rel=0`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>
    );
  }

  const inner = (
    <>
      <Image
        src={poster}
        alt={posterAlt}
        fill
        sizes="(max-width: 1023px) 92vw, 56vw"
        className={styles.media}
      />
      <span className={styles.scrim} aria-hidden="true" />

      <span className={styles.content}>
        <span className={styles.badge}>{eyebrow}</span>
        <span className={styles.playWrap}>
          <span className={styles.play} aria-hidden="true">
            <Play size={26} fill="currentColor" strokeWidth={0} />
          </span>
        </span>
        <span className={styles.videoTitle}>{title}</span>
      </span>
    </>
  );

  if (videoId) {
    return (
      <button
        type="button"
        className={`${styles.player} ${styles.buttonReset}`}
        onClick={() => setPlaying(true)}
        aria-label={`Play video: ${title}`}
      >
        {inner}
      </button>
    );
  }

  if (!/^https?:\/\//.test(watchUrl)) {
    return (
      <Link
        className={styles.player}
        href={watchUrl}
        aria-label={`${eyebrow}: ${title}`}
      >
        {inner}
      </Link>
    );
  }

  return (
    <a
      className={styles.player}
      href={watchUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${eyebrow}: ${title} — opens in a new tab`}
    >
      {inner}
    </a>
  );
}
