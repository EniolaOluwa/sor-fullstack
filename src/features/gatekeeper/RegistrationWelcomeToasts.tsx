"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import {
  GATEKEEPER_REGISTRATION_EVENTS_PATH,
  GATEKEEPER_REGISTRATION_WELCOME_EVENT,
  gatekeeperRegistrationWelcomeSchema,
  type GatekeeperRegistrationWelcomeEvent,
} from "@/lib/gatekeeper/registration-events";
import styles from "./RegistrationWelcomeToasts.module.css";

const TOAST_DURATION_MS = 6_000;
const MAX_QUEUED_TOASTS = 24;
const MAX_REMEMBERED_EVENT_IDS = 100;

function useRegistrationWelcomeEvents() {
  const [current, setCurrent] =
    useState<GatekeeperRegistrationWelcomeEvent | null>(null);
  const currentRef = useRef<GatekeeperRegistrationWelcomeEvent | null>(null);
  const queueRef = useRef<GatekeeperRegistrationWelcomeEvent[]>([]);
  const seenEventIdsRef = useRef<string[]>([]);

  const dismiss = useCallback((id: string) => {
    if (currentRef.current?.id !== id) return;
    const next = queueRef.current.shift() ?? null;
    currentRef.current = next;
    setCurrent(next);
  }, []);

  useEffect(() => {
    if (typeof EventSource === "undefined") return;

    const source = new EventSource(GATEKEEPER_REGISTRATION_EVENTS_PATH);

    const onWelcome = (message: Event) => {
      const data = (message as MessageEvent<string>).data;
      let payload: unknown;
      try {
        payload = JSON.parse(data);
      } catch {
        return;
      }

      const parsed = gatekeeperRegistrationWelcomeSchema.safeParse(payload);
      if (!parsed.success) return;

      const event = parsed.data;
      if (seenEventIdsRef.current.includes(event.id)) return;

      seenEventIdsRef.current.push(event.id);
      if (seenEventIdsRef.current.length > MAX_REMEMBERED_EVENT_IDS) {
        seenEventIdsRef.current.shift();
      }

      if (currentRef.current === null) {
        currentRef.current = event;
        setCurrent(event);
      } else if (queueRef.current.length < MAX_QUEUED_TOASTS) {
        queueRef.current.push(event);
      }
    };

    source.addEventListener(
      GATEKEEPER_REGISTRATION_WELCOME_EVENT,
      onWelcome,
    );

    return () => {
      source.removeEventListener(
        GATEKEEPER_REGISTRATION_WELCOME_EVENT,
        onWelcome,
      );
      // Closing stops EventSource's built-in reconnection as well.
      source.close();
      queueRef.current = [];
    };
  }, []);

  useEffect(() => {
    if (!current) return;
    const timer = window.setTimeout(() => {
      dismiss(current.id);
    }, TOAST_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [current, dismiss]);

  return { current, dismiss };
}

/**
 * Listens only while mounted. Each welcome stays for a few seconds, bursts
 * queue in order instead of overwriting one another, and unmounting closes the
 * stream and clears every pending timer/queue entry.
 */
export default function RegistrationWelcomeToasts() {
  const { current, dismiss } = useRegistrationWelcomeEvents();

  return (
    <div
      className={styles.region}
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      {current ? (
        <div key={current.id} className={styles.toast}>
          <span className={styles.accent} aria-hidden="true" />
          <p className={styles.message}>Welcome, {current.fullName}!</p>
          <button
            type="button"
            className={styles.dismiss}
            onClick={() => dismiss(current.id)}
            aria-label={`Dismiss welcome for ${current.fullName}`}
          >
            <X aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
