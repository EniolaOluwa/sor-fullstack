"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import styles from "./admin.module.css";

/**
 * Clamped written testimony that expands on demand. The toggle only appears
 * when the text is actually truncated at the current width.
 */
export default function ExpandableBody({ body }: { body: string }) {
  const [expanded, setExpanded] = useState(false);
  const [truncated, setTruncated] = useState(false);
  const bodyRef = useRef<HTMLParagraphElement | null>(null);

  useEffect(() => {
    const element = bodyRef.current;
    if (!element) return;

    setTruncated(element.scrollHeight > element.clientHeight + 1);
  }, [body]);

  return (
    <div className={styles.bodyBlock}>
      <p
        ref={bodyRef}
        className={`${styles.body}${expanded ? ` ${styles.bodyExpanded}` : ""}`}
      >
        {body}
      </p>

      {(truncated || expanded) && (
        <button
          type="button"
          className={styles.expandButton}
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
        >
          {expanded ? "Show less" : "Read more"}
          <ChevronDown
            size={14}
            aria-hidden="true"
            className={`${styles.expandChevron}${
              expanded ? ` ${styles.expandChevronUp}` : ""
            }`}
          />
        </button>
      )}
    </div>
  );
}
