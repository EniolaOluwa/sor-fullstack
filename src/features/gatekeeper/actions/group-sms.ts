"use server";

import { requireGatekeeperActor } from "@/server/gatekeeper/guards";
import {
  getGatekeeperGroupSmsStats,
  prepareGatekeeperGroupSmsBatch,
  type GatekeeperGroupSmsStats,
} from "@/server/services/gatekeeper";
import {
  getGatekeeperSmsReadiness,
  processGatekeeperGroupSmsQueue,
} from "@/server/services/gatekeeper-sms";

export type GatekeeperGroupSmsActionResult = {
  status: "success" | "error";
  message: string;
  stats: GatekeeperGroupSmsStats;
  processed: number;
  hasPending: boolean;
};

async function currentStats(): Promise<GatekeeperGroupSmsStats> {
  return getGatekeeperGroupSmsStats();
}

function readinessError(): string | null {
  const readiness = getGatekeeperSmsReadiness();
  if (!readiness.kudiConfigured) {
    return "KudiSMS is not configured, so no messages were sent.";
  }
  if (!readiness.programUrl) {
    return "The programme download link is not configured, so no messages were sent.";
  }
  return null;
}

/**
 * Queues every registration that has not accepted the assignment SMS yet,
 * then sends the first batch. The dashboard client keeps calling
 * `processGatekeeperGroupSmsAction` until no pending rows remain.
 */
export async function startGatekeeperGroupSmsAction(): Promise<GatekeeperGroupSmsActionResult> {
  try {
    await requireGatekeeperActor();
  } catch {
    return {
      status: "error",
      message: "Your session has expired. Sign in again.",
      stats: await currentStats(),
      processed: 0,
      hasPending: false,
    };
  }

  const configError = readinessError();
  if (configError) {
    return {
      status: "error",
      message: configError,
      stats: await currentStats(),
      processed: 0,
      hasPending: false,
    };
  }

  await prepareGatekeeperGroupSmsBatch();
  const result = await processGatekeeperGroupSmsQueue({ limit: 10 });

  return {
    status: "success",
    message: "",
    stats: result.stats,
    processed: result.processed,
    hasPending: result.stats.pending > 0,
  };
}

/** Sends the next batch of already-queued assignment SMSs. */
export async function processGatekeeperGroupSmsAction(): Promise<GatekeeperGroupSmsActionResult> {
  try {
    await requireGatekeeperActor();
  } catch {
    return {
      status: "error",
      message: "Your session has expired. Sign in again.",
      stats: await currentStats(),
      processed: 0,
      hasPending: false,
    };
  }

  const configError = readinessError();
  if (configError) {
    return {
      status: "error",
      message: configError,
      stats: await currentStats(),
      processed: 0,
      hasPending: false,
    };
  }

  const result = await processGatekeeperGroupSmsQueue({ limit: 10 });

  return {
    status: "success",
    message: "",
    stats: result.stats,
    processed: result.processed,
    hasPending: result.stats.pending > 0,
  };
}
