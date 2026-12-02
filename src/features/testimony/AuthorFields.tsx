"use client";

import styles from "./testimony.module.css";

export type ProgramOption = {
  id: string;
  name: string;
};

type AuthorFieldsProps = {
  name: string;
  onNameChange: (value: string) => void;
  anonymous: boolean;
  onAnonymousChange: (value: boolean) => void;
  programs: ProgramOption[];
  programId: string;
  onProgramChange: (value: string) => void;
  disabled?: boolean;
};

/** Name + program + anonymous toggle, shared by the write and record flows. */
export default function AuthorFields({
  name,
  onNameChange,
  anonymous,
  onAnonymousChange,
  programs,
  programId,
  onProgramChange,
  disabled = false,
}: AuthorFieldsProps) {
  return (
    <>
      <label className={styles.field}>
        <span className={styles.label}>Your name</span>
        <input
          className={styles.input}
          type="text"
          name="authorName"
          autoComplete="name"
          enterKeyHint="next"
          maxLength={80}
          placeholder="e.g. Grace Okafor"
          value={name}
          onChange={(event) => onNameChange(event.target.value)}
          disabled={disabled || anonymous}
        />
      </label>

      <label className={styles.field}>
        <span className={styles.label}>Where did it happen?</span>
        <select
          className={styles.input}
          name="programId"
          value={programId}
          onChange={(event) => onProgramChange(event.target.value)}
          disabled={disabled}
          required
        >
          <option value="" disabled>
            Select a program
          </option>
          {programs.map((program) => (
            <option key={program.id} value={program.id}>
              {program.name}
            </option>
          ))}
        </select>
      </label>

      <div className={styles.switchRow}>
        <span className={styles.switchText}>
          <span className={styles.switchTitle}>Post anonymously</span>
          <span className={styles.switchHint}>
            Leave your name out of the submission.
          </span>
        </span>
        <label className={styles.switch}>
          <input
            className={styles.switchInput}
            type="checkbox"
            checked={anonymous}
            onChange={(event) => onAnonymousChange(event.target.checked)}
            disabled={disabled}
          />
          <span className={styles.switchTrack} aria-hidden="true">
            <span className={styles.switchThumb} />
          </span>
        </label>
      </div>
    </>
  );
}