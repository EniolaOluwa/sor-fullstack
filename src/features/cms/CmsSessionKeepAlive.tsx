"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef } from "react";
import { touchCmsSessionAction } from "./actions/auth";

const HEARTBEAT_THROTTLE_MS = 60_000;

const ACTIVITY_EVENTS = [
  "pointerdown",
  "keydown",
  "wheel",
  "touchstart",
  "scroll",
] as const;

/**
 * Sliding two-hour inactivity session for the CMS.
 *
 * Records real editor activity (pointer, keyboard, touch, wheel, scroll, route
 * changes) at most once per minute via a Server Action, refreshing both the
 * server session expiry and the encrypted cookie TTL. When the browser reaches
 * the last known expiry the tab redirects to login; server guards enforce the
 * same expiry independently.
 */
export default function CmsSessionKeepAlive({
  basePath,
}: {
  basePath: string;
}) {
  const pathname = usePathname() ?? "";
  const router = useRouter();
  const initialPathRef = useRef(pathname);
  const lastSentRef = useRef(0);
  const inFlightRef = useRef(false);
  const trailingRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const expiryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const redirectToLogin = useCallback(() => {
    router.replace(`${basePath}/login`);
    router.refresh();
  }, [basePath, router]);

  const scheduleExpiry = useCallback(
    (expiresAtIso: string) => {
      const expiresAt = new Date(expiresAtIso).getTime();
      if (Number.isNaN(expiresAt)) return;
      if (expiryTimerRef.current) clearTimeout(expiryTimerRef.current);
      const delay = Math.max(0, expiresAt - Date.now());
      expiryTimerRef.current = setTimeout(redirectToLogin, delay + 500);
    },
    [redirectToLogin],
  );

  const sendHeartbeat = useCallback(async () => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    lastSentRef.current = Date.now();
    try {
      const result = await touchCmsSessionAction();
      if (!result.ok) {
        redirectToLogin();
        return;
      }
      scheduleExpiry(result.expiresAt);
    } catch {
      // Network hiccup: keep the page usable. The server guard remains the
      // source of truth on the next action or navigation.
    } finally {
      inFlightRef.current = false;
    }
  }, [redirectToLogin, scheduleExpiry]);

  const markActivity = useCallback(() => {
    const elapsed = Date.now() - lastSentRef.current;
    if (elapsed >= HEARTBEAT_THROTTLE_MS) {
      void sendHeartbeat();
      return;
    }
    if (trailingRef.current !== null) return;
    // Trailing heartbeat ensures the last activity before a quiet period is
    // recorded, without sending one request per pointer/key event.
    trailingRef.current = setTimeout(() => {
      trailingRef.current = null;
      void sendHeartbeat();
    }, HEARTBEAT_THROTTLE_MS - elapsed);
  }, [sendHeartbeat]);

  useEffect(() => {
    lastSentRef.current = 0;
    void sendHeartbeat();

    const listener = () => markActivity();
    for (const eventName of ACTIVITY_EVENTS) {
      window.addEventListener(eventName, listener, { capture: true, passive: true });
    }

    return () => {
      for (const eventName of ACTIVITY_EVENTS) {
        window.removeEventListener(eventName, listener, true);
      }
      if (trailingRef.current) clearTimeout(trailingRef.current);
      if (expiryTimerRef.current) clearTimeout(expiryTimerRef.current);
    };
  }, [markActivity, sendHeartbeat]);

  useEffect(() => {
    if (pathname === initialPathRef.current) return;
    initialPathRef.current = pathname;
    markActivity();
  }, [pathname, markActivity]);

  return null;
}
