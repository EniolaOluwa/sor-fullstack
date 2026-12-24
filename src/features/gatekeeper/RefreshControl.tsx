"use client";

import { useCallback, useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";
import styles from "./RefreshControl.module.css";

type RefreshControlProps = {
  /** When set, refreshes the current server view on this cadence while mounted. */
  pollIntervalMs?: number;
};

/**
 * Refreshes the current Gatekeeper server view in place. Preserves the URL
 * (including list filters and page) and removes its polling timer on unmount.
 */
export default function RefreshControl({
  pollIntervalMs,
}: RefreshControlProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const refresh = useCallback(() => {
    startTransition(() => {
      router.refresh();
    });
  }, [router, startTransition]);

  useEffect(() => {
    if (!pollIntervalMs || pollIntervalMs <= 0) return;

    const timer = window.setInterval(refresh, pollIntervalMs);
    return () => window.clearInterval(timer);
  }, [pollIntervalMs, refresh]);

  return (
    <button
      type="button"
      className={styles.button}
      onClick={refresh}
      disabled={pending}
      aria-busy={pending || undefined}
    >
      <RefreshCw
        className={`${styles.icon} ${pending ? styles.spinning : ""}`}
        size={16}
        strokeWidth={2.1}
        aria-hidden="true"
      />
      <span>{pending ? "Refreshing…" : "Refresh"}</span>
    </button>
  );
}
