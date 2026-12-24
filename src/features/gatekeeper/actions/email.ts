"use server";

import { requireGatekeeperActor } from "@/server/gatekeeper/guards";
import {
  getGatekeeperEmailReadiness,
  processGatekeeperEmailQueue,
} from "@/server/services/gatekeeper-email";
import {
  getGatekeeperEmailStats,
  prepareGatekeeperEmailBatch,
  type GatekeeperEmailStats,
} from "@/server/services/gatekeeper";

export type GatekeeperEmailActionResult = {
  status: "success" | "error";
  message: string;
  stats: GatekeeperEmailStats;
  processed: number;
  hasPending: boolean;
};

async function currentStats(): Promise<GatekeeperEmailStats> {
  return getGatekeeperEmailStats();
}

function readinessError(): string | null {
  const readiness = getGatekeeperEmailReadiness();
  if (!readiness.resendConfigured) {
    return "Resend is not configured, so no emails were sent.";
  }
  if (!readiness.programUrl) {
    return "The programme download link is not configured, so no emails were sent.";
  }
  return null;
}

/** Queues unsent assignment emails, then sends the first batch. */
export async function startGatekeeperEmailAction(): Promise<GatekeeperEmailActionResult> {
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

  await prepareGatekeeperEmailBatch();
  const result = await processGatekeeperEmailQueue({ limit: 10 });

  return {
    status: "success",
    message: "",
    stats: result.stats,
    processed: result.processed,
    hasPending: result.stats.pending > 0,
  };
}

/** Sends the next batch of already-queued assignment emails. */
export async function processGatekeeperEmailAction(): Promise<GatekeeperEmailActionResult> {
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

  const result = await processGatekeeperEmailQueue({ limit: 10 });

  return {
    status: "success",
    message: "",
    stats: result.stats,
    processed: result.processed,
    hasPending: result.stats.pending > 0,
  };
}
