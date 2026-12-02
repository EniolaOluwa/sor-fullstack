"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const VISITOR_KEY = "sor:visitorId";

function getVisitorId(): string {
  try {
    const existing = localStorage.getItem(VISITOR_KEY);
    if (existing) return existing;
    const id = crypto.randomUUID();
    localStorage.setItem(VISITOR_KEY, id);
    return id;
  } catch {
    return crypto.randomUUID();
  }
}

type VisitTrackerProps = {
  /** Beacon endpoint — each product records into its own table. */
  endpoint?: string;
};

/**
 * Fires a page-view beacon on each navigation. Mounted in the audience layout
 * (Sound of Revival) and the testimony layout (standalone product), so the two
 * products keep separate analytics.
 */
export default function VisitTracker({
  endpoint = "/api/track",
}: VisitTrackerProps) {
  const pathname = usePathname();

  useEffect(() => {
    const visitorId = getVisitorId();
    const body = JSON.stringify({ path: pathname, visitorId });

    if (typeof navigator.sendBeacon === "function") {
      navigator.sendBeacon(
        endpoint,
        new Blob([body], { type: "application/json" }),
      );
    } else {
      void fetch(endpoint, {
        method: "POST",
        body,
        headers: { "Content-Type": "application/json" },
        keepalive: true,
      });
    }
  }, [pathname, endpoint]);

  return null;
}