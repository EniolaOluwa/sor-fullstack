"use client";

import { useTransition, useState } from "react";
import { ArrowLeft, LoaderCircle, Send } from "lucide-react";
import AuthorFields, { type ProgramOption } from "./AuthorFields";
import SuccessState from "./SuccessState";
import { submitTextTestimony } from "./actions";
import styles from "./testimony.module.css";

const MAX_BODY = 2000;

export default function TextTestimonyForm({
  onBack,
  programs,
}: {
  onBack: () => void;
  programs: ProgramOption[];
}) {
  const [name, setName] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [programId, setProgramId] = useState("");
  const [body, setBody] = useState("");
  const [website, setWebsite] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [pending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    setError(null);
    startTransition(async () => {
      const result = await submitTextTestimony({
        authorName: name,
        body,
        anonymous,
        programId,
        website,
      });

      if (result.ok) {
        setDone(true);
      } else {
        setError(result.error);
      }
    });
  }

  if (done) {
    return (
      <SuccessState
        title="Amen."
        body="Your testimony has been received. Thank you for sharing what God has done."
        onReset={() => {
          setDone(false);
          setBody("");
        }}
      />
    );
  }

  return (
    <div className={styles.panel}>
      <header className={styles.panelHeader}>
        <button
          type="button"
          className={styles.backButton}
          onClick={onBack}
          disabled={pending}
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back
        </button>
        <span className={styles.panelTitle}>Write it</span>
      </header>

      <form className={styles.form} onSubmit={handleSubmit}>
        <AuthorFields
          name={name}
          onNameChange={setName}
          anonymous={anonymous}
          onAnonymousChange={setAnonymous}
          programs={programs}
          programId={programId}
          onProgramChange={setProgramId}
          disabled={pending}
        />

        <label className={styles.field}>
          <span className={styles.label}>Your testimony</span>
          <textarea
            className={styles.textarea}
            name="body"
            maxLength={MAX_BODY}
            placeholder="What has God done for you?"
            value={body}
            onChange={(event) => setBody(event.target.value)}
            disabled={pending}
            required
          />
          <span className={styles.counter}>
            {body.length} / {MAX_BODY}
          </span>
        </label>

        <div className={styles.honeypot} aria-hidden="true">
          <label>
            Website
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(event) => setWebsite(event.target.value)}
            />
          </label>
        </div>

        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          className={styles.primaryButton}
          disabled={pending || body.trim().length < 5 || !programId}
        >
          {pending ? (
            <LoaderCircle size={18} className={styles.spin} aria-hidden="true" />
          ) : (
            <Send size={18} aria-hidden="true" />
          )}
          {pending ? "Sending…" : "Submit testimony"}
        </button>

        <p className={styles.hint}>
          Submissions are private — only the church team sees them.
        </p>
      </form>
    </div>
  );
}