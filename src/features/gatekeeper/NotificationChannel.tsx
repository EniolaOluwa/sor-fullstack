"use client";

import {
  LoaderCircle,
  Mail,
  MessageSquareText,
  RefreshCw,
  Send,
  TriangleAlert,
} from "lucide-react";
import GatekeeperButton from "./GatekeeperButton";
import styles from "./NotificationChannel.module.css";

export type NotificationChannelStats = {
  total: number;
  accepted: number;
  pending: number;
  failed: number;
  notConfigured: number;
  notQueued: number;
  needsSend: number;
};

type NotificationChannelProps = {
  channel: "sms" | "email";
  headingId: string;
  title: string;
  hint: string;
  sentLabel: string;
  stats: NotificationChannelStats;
  pending: boolean;
  canSend: boolean;
  buttonLabel: string;
  onSend: () => void;
  warning: string | null;
  completeText: string | null;
  message: {
    tone: "error" | "success";
    text: string;
  } | null;
};

export default function NotificationChannel({
  channel,
  headingId,
  title,
  hint,
  sentLabel,
  stats,
  pending,
  canSend,
  buttonLabel,
  onSend,
  warning,
  completeText,
  message,
}: NotificationChannelProps) {
  const isSms = channel === "sms";
  const ChannelIcon = isSms ? MessageSquareText : Mail;
  const ActionIcon = isSms ? Send : Mail;
  const notYetSent = stats.notQueued + stats.notConfigured;
  const sentPercent =
    stats.total > 0
      ? Math.min(100, Math.round((stats.accepted / stats.total) * 100))
      : 0;

  return (
    <article
      className={styles.lane}
      data-channel={channel}
      aria-labelledby={headingId}
    >
      <header className={styles.head}>
        <span className={styles.icon} aria-hidden="true">
          <ChannelIcon size={17} strokeWidth={2.1} />
        </span>
        <div className={styles.headText}>
          <p className={styles.kicker}>
            {isSms ? "SMS · KudiSMS" : "Email · Resend"}
          </p>
          <h3 id={headingId} className={styles.title}>
            {title}
          </h3>
        </div>
      </header>

      <p className={styles.hint}>{hint}</p>

      <div className={styles.progressBlock}>
        <div className={styles.progressMeta}>
          <span>{sentLabel}</span>
          <strong>
            {stats.accepted} of {stats.total}
          </strong>
        </div>
        <div
          className={styles.progressTrack}
          role="progressbar"
          aria-label={`${title} sent`}
          aria-valuemin={0}
          aria-valuemax={Math.max(1, stats.total)}
          aria-valuenow={stats.accepted}
        >
          <span
            className={styles.progressFill}
            style={{ width: `${sentPercent}%` }}
          />
        </div>
      </div>

      <dl className={styles.stats}>
        <div className={styles.stat}>
          <dt>Waiting</dt>
          <dd>{stats.pending}</dd>
        </div>
        <div className={styles.stat}>
          <dt>Failed</dt>
          <dd>{stats.failed}</dd>
        </div>
        <div className={styles.stat}>
          <dt>Not sent yet</dt>
          <dd>{notYetSent}</dd>
        </div>
      </dl>

      {warning ? (
        <p className={styles.warning} role="status">
          <TriangleAlert size={14} strokeWidth={2.2} aria-hidden="true" />
          <span>{warning}</span>
        </p>
      ) : null}

      {completeText ? (
        <p className={styles.complete} role="status">
          {completeText}
        </p>
      ) : null}

      {message ? (
        <p
          className={message.tone === "error" ? styles.error : styles.success}
          role={message.tone === "error" ? "alert" : "status"}
        >
          {message.text}
        </p>
      ) : null}

      <GatekeeperButton
        type="button"
        className={styles.action}
        onClick={onSend}
        disabled={pending || !canSend}
      >
        {pending ? (
          <LoaderCircle
            size={16}
            className={styles.spinner}
            aria-hidden="true"
          />
        ) : stats.pending > 0 ? (
          <RefreshCw size={16} strokeWidth={2.2} aria-hidden="true" />
        ) : (
          <ActionIcon size={16} strokeWidth={2.2} aria-hidden="true" />
        )}
        {pending ? "Sending…" : buttonLabel}
      </GatekeeperButton>
    </article>
  );
}
