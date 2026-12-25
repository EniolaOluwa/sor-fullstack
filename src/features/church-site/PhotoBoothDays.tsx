"use client";

import {
  Camera,
  Eye,
  Smile,
  Sparkles,
  Users,
  ArrowUpRight,
} from "lucide-react";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import CtaLink from "@/features/church-site/CtaLink";
import {
  driveFolderUrl,
  PHOTO_CATEGORIES,
  PHOTO_DAYS,
  type PhotoCategoryId,
} from "@/lib/retreat-photos";
import styles from "./PhotoBoothDays.module.css";

const CATEGORY_ICONS: Record<PhotoCategoryId, typeof Camera> = {
  posing: Camera,
  amen: Smile,
  unawares: Eye,
  focusing: Sparkles,
  crowd: Users,
};

/**
 * Story-style day switcher and album moodboard for the December Retreat photo
 * gallery. The categories render once from the shared list; switching days
 * swaps the active folder lookup and replays a subtle staggered reveal.
 */
export default function PhotoBoothDays() {
  const [activeDay, setActiveDay] = useState(0);
  const baseId = useId();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const tabId = (index: number) => `${baseId}-tab-${index}`;
  const panelId = `${baseId}-panel`;
  const activeLinks = PHOTO_DAYS[activeDay].links;

  const selectDay = (index: number) => {
    setActiveDay(index);
    tabRefs.current[index]?.focus();
  };

  const onTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    const lastIndex = PHOTO_DAYS.length - 1;
    let nextIndex: number | null = null;

    switch (event.key) {
      case "ArrowRight":
        nextIndex = index === lastIndex ? 0 : index + 1;
        break;
      case "ArrowLeft":
        nextIndex = index === 0 ? lastIndex : index - 1;
        break;
      case "Home":
        nextIndex = 0;
        break;
      case "End":
        nextIndex = lastIndex;
        break;
      default:
        return;
    }

    event.preventDefault();
    selectDay(nextIndex);
  };

  return (
    <div className={styles.root}>
      <div
        className={styles.stories}
        role="tablist"
        aria-label="Choose a retreat day"
      >
        {PHOTO_DAYS.map((_, index) => {
          const selected = index === activeDay;
          return (
            <button
              key={index}
              ref={(node) => {
                tabRefs.current[index] = node;
              }}
              id={tabId(index)}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={panelId}
              tabIndex={selected ? 0 : -1}
              className={styles.story}
              onClick={() => selectDay(index)}
              onKeyDown={(event) => onTabKeyDown(event, index)}
            >
              <span className={styles.storyRing} aria-hidden="true">
                <span className={styles.storyCore}>
                  {String(index + 1).padStart(2, "0")}
                </span>
              </span>
              <span className={styles.storyLabel}>Day {index + 1}</span>
            </button>
          );
        })}
      </div>

      <div className={styles.dayHead}>
        <h2 className={styles.dayTitle}>
          <span className={styles.dayTitleLead}>Day {activeDay + 1}</span>{" "}
          <span className={styles.dayTitleTail}>albums</span>
        </h2>
        <p className={styles.dayNote}>
          Opens in Google Drive
          <ArrowUpRight size={14} strokeWidth={2.2} aria-hidden="true" />
        </p>
      </div>

      <div
        id={panelId}
        role="tabpanel"
        aria-labelledby={tabId(activeDay)}
        tabIndex={0}
        className={styles.panel}
      >
        <ul key={activeDay} className={styles.grid}>
          {PHOTO_CATEGORIES.map((category, index) => {
            const folderId = activeLinks[category.id];
            const Icon = CATEGORY_ICONS[category.id];
            const featured = index === 0;

            return (
              <li
                key={category.id}
                className={styles.card}
                data-featured={featured ? "true" : undefined}
                data-category={category.id}
              >
                <div className={styles.cover} aria-hidden="true">
                  <span className={styles.coverRing} />
                  <span className={styles.coverIcon}>
                    <Icon size={featured ? 34 : 26} strokeWidth={1.8} />
                  </span>
                  <span className={styles.coverNumber}>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>

                <div className={styles.body}>
                  <div className={styles.copy}>
                    <p className={styles.meta}>
                      Day {activeDay + 1} · Album
                    </p>
                    <h3 className={styles.title}>{category.label}</h3>
                  </div>

                  {folderId ? (
                    <CtaLink
                      href={driveFolderUrl(folderId)}
                      tone="inline"
                      className={styles.action}
                      ariaLabel={`Open ${category.label} album for Day ${
                        activeDay + 1
                      } (opens in a new tab)`}
                    >
                      Open album
                    </CtaLink>
                  ) : (
                    <span className={styles.soon}>Coming soon</span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
