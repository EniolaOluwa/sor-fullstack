"use client";

import { ArrowRight, Check, LoaderCircle } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  useTransition,
  type FormEvent,
} from "react";
import type { SiteSettings } from "@/lib/website/schema";
import {
  subscribeToNewsletterAction,
  type NewsletterFormState,
} from "./actions";
import styles from "./NewsletterForm.module.css";

type NewsletterFormProps = {
  newsletter: SiteSettings["newsletter"];
};

const initialState: NewsletterFormState = { status: "idle", message: "" };

export default function NewsletterForm({ newsletter }: NewsletterFormProps) {
  const [state, setState] = useState<NewsletterFormState>(initialState);
  const [email, setEmail] = useState("");
  const [pending, startTransition] = useTransition();
  const startedAtRef = useRef<HTMLInputElement>(null);

  // Timing trap: stamp mount time in the DOM only, so SSR markup stays empty.
  useEffect(() => {
    if (startedAtRef.current) {
      startedAtRef.current.value = String(Date.now());
    }
  }, []);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const previousState = state;

    startTransition(async () => {
      const result = await subscribeToNewsletterAction(
        previousState,
        formData,
      );
      setState(result);

      // Keep the address on error so it can be corrected; clear on success
      // and restart the timing trap for any follow-up submission.
      if (result.status === "success") {
        setEmail("");
        if (startedAtRef.current) {
          startedAtRef.current.value = String(Date.now());
        }
      }
    });
  };

  const statusClasses = [
    styles.status,
    state.status === "error" ? styles.error : "",
    state.status === "success" ? styles.success : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <label htmlFor="newsletter-email" className={styles.label}>
        {newsletter.fieldLabel}
      </label>

      <div className={styles.row}>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          placeholder={newsletter.placeholder}
          className={styles.input}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-invalid={state.status === "error" ? true : undefined}
          aria-describedby="newsletter-status"
          disabled={pending}
        />
        <button type="submit" className={styles.button} disabled={pending}>
          {pending ? (
            <>
              <LoaderCircle
                size={18}
                aria-hidden="true"
                className={styles.spinner}
              />
              <span>{newsletter.sendingLabel}</span>
            </>
          ) : (
            <>
              <span>{newsletter.submitLabel}</span>
              <ArrowRight size={18} strokeWidth={2.25} aria-hidden="true" />
            </>
          )}
        </button>
      </div>

      {/* Honeypot — hidden from people and assistive tech; bots fill it in. */}
      <div className={styles.trap} aria-hidden="true">
        <label htmlFor="newsletter-website">Leave this field empty</label>
        <input
          id="newsletter-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>
      <input
        ref={startedAtRef}
        type="hidden"
        name="startedAt"
        defaultValue=""
      />

      <p
        id="newsletter-status"
        className={statusClasses}
        role="status"
        aria-live="polite"
      >
        {state.status === "success" ? (
          <Check size={16} strokeWidth={2.5} aria-hidden="true" />
        ) : null}
        {state.message}
      </p>

      <p className={styles.privacy}>{newsletter.privacy}</p>
    </form>
  );
}
