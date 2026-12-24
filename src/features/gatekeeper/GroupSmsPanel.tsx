"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { GatekeeperGroupSmsStats } from "@/server/services/gatekeeper";
import NotificationChannel from "./NotificationChannel";
import {
  processGatekeeperGroupSmsAction,
  startGatekeeperGroupSmsAction,
  type GatekeeperGroupSmsActionResult,
} from "./actions/group-sms";

type GroupSmsPanelProps = {
  initialStats: GatekeeperGroupSmsStats;
  readiness: {
    ready: boolean;
    kudiConfigured: boolean;
    hasProgramUrl: boolean;
  };
};

const MAX_BATCHES_PER_RUN = 200;

export default function GroupSmsPanel({
  initialStats,
  readiness,
}: GroupSmsPanelProps) {
  const router = useRouter();
  const [stats, setStats] = useState(initialStats);
  const [lastServerStats, setLastServerStats] = useState(initialStats);
  const [message, setMessage] = useState<{
    tone: "error" | "success";
    text: string;
  } | null>(null);
  const [pending, startTransition] = useTransition();

  // Adopt refreshed server stats after a manual or scheduled dashboard refresh.
  if (initialStats !== lastServerStats) {
    setLastServerStats(initialStats);
    setStats(initialStats);
  }

  const runBatches = async (first: GatekeeperGroupSmsActionResult) => {
    let result = first;
    setStats(result.stats);

    if (result.status === "error") {
      setMessage({ tone: "error", text: result.message });
      return;
    }

    let batches = 0;
    while (result.hasPending && result.processed > 0 && batches < MAX_BATCHES_PER_RUN) {
      result = await processGatekeeperGroupSmsAction();
      setStats(result.stats);
      batches += 1;
      if (result.status === "error") {
        setMessage({ tone: "error", text: result.message });
        return;
      }
    }

    if (result.stats.pending > 0) {
      setMessage({
        tone: "error",
        text: "Sending paused. Press Continue sending to pick up the remaining messages.",
      });
    } else if (result.stats.failed > 0) {
      setMessage({
        tone: "error",
        text: `${result.stats.failed} message${result.stats.failed === 1 ? "" : "s"} failed. Review the registrations and retry.`,
      });
    } else {
      setMessage({
        tone: "success",
        text: "All participants have received their assignment SMS.",
      });
    }
  };

  const handleSend = () => {
    if (pending || !readiness.ready) return;

    const continuing = stats.pending > 0;
    if (!continuing && stats.needsSend > 0) {
      const confirmed = window.confirm(
        `Send the Bible study group and programme SMS to ${stats.needsSend} participant${stats.needsSend === 1 ? "" : "s"}? Participants who already received it will not be texted again. KudiSMS bills per message segment.`,
      );
      if (!confirmed) return;
    }

    setMessage(null);
    startTransition(async () => {
      try {
        const first = continuing
          ? await processGatekeeperGroupSmsAction()
          : await startGatekeeperGroupSmsAction();
        await runBatches(first);
        router.refresh();
      } catch {
        setMessage({
          tone: "error",
          text: "Could not send SMSs right now. Check the connection and try again.",
        });
      }
    });
  };

  const notYetSent = stats.notQueued + stats.notConfigured;
  const canSend = readiness.ready && stats.needsSend > 0;
  const buttonLabel =
    stats.total === 0
      ? "No participants yet"
      : stats.pending > 0
        ? `Continue sending (${stats.pending})`
        : stats.failed > 0 && notYetSent === 0
          ? `Retry failed (${stats.failed})`
          : `Send to participants (${stats.needsSend})`;

  const warning = !readiness.ready
    ? !readiness.kudiConfigured
      ? "KudiSMS is not configured. Add its credentials before sending."
      : !readiness.hasProgramUrl
        ? "The programme download link is not configured. Set GATEKEEPER_PROGRAM_URL before sending."
        : "SMS sending is not available right now."
    : null;
  const completeText =
    stats.needsSend === 0 && stats.total > 0
      ? `All ${stats.total} ${
          stats.total === 1
            ? "registered participant has"
            : "registered participants have"
        } received the assignment SMS.`
      : null;

  return (
    <NotificationChannel
      channel="sms"
      headingId="assignment-sms-heading"
      title="Assignment SMS"
      hint="Bible study group, programme link and ID card by text."
      sentLabel="Texted"
      stats={stats}
      pending={pending}
      canSend={canSend}
      buttonLabel={buttonLabel}
      onSend={handleSend}
      warning={warning}
      completeText={completeText}
      message={message}
    />
  );
}
