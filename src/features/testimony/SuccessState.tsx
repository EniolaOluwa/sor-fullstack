"use client";

import { Check } from "lucide-react";
import styles from "./testimony.module.css";

type SuccessStateProps = {
  title: string;
  body: string;
  onReset: () => void;
};

export default function SuccessState({
  title,
  body,
  onReset,
}: SuccessStateProps) {
  return (
    <div className={styles.success} role="status">
      <span className={styles.successIcon}>
        <Check size={30} strokeWidth={2.5} aria-hidden="true" />
      </span>
      <h2 className={styles.successTitle}>{title}</h2>
      <p className={styles.successBody}>{body}</p>
      <button
        type="button"
        className={`${styles.secondaryButton} ${styles.successButton}`}
        onClick={onReset}
      >
        Share another testimony
      </button>
    </div>
  );
}