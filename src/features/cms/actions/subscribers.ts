"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { requireCmsUser } from "@/server/cms/guards";
import {
  deleteNewsletterSubscriber,
  listNewsletterSubscribers,
} from "@/server/services/newsletter";

async function ownerGate(): Promise<true | string> {
  let user;
  try {
    user = await requireCmsUser();
  } catch {
    return "Your session has expired. Sign in again.";
  }
  if (user.role !== "owner") {
    return "Only an owner can view or manage newsletter subscribers.";
  }
  return true;
}

export type SubscriberActionResult = { ok: true } | { ok: false; error: string };

export async function deleteSubscriberAction(input: {
  id: string;
}): Promise<SubscriberActionResult> {
  const gate = await ownerGate();
  if (gate !== true) return { ok: false, error: gate };

  const parsed = z.object({ id: z.string().uuid() }).safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid subscriber." };

  const deleted = await deleteNewsletterSubscriber(parsed.data.id);
  if (!deleted) return { ok: false, error: "That subscriber no longer exists." };

  refresh();
  return { ok: true };
}

export type SubscriberExportResult =
  | { ok: true; csv: string; filename: string; count: number }
  | { ok: false; error: string };

function csvCell(value: string): string {
  return `"${value.replace(/"/g, '""')}"`;
}

export async function exportSubscribersCsvAction(): Promise<SubscriberExportResult> {
  const gate = await ownerGate();
  if (gate !== true) return { ok: false, error: gate };

  const subscribers = await listNewsletterSubscribers();
  const rows = [
    ["Email", "Subscribed at (UTC)"].map(csvCell).join(","),
    ...subscribers.map((subscriber) =>
      [subscriber.email, subscriber.createdAt].map(csvCell).join(","),
    ),
  ];
  const date = new Date().toISOString().slice(0, 10);

  return {
    ok: true,
    csv: `\uFEFF${rows.join("\r\n")}\r\n`,
    filename: `dlcf-lugbe-subscribers-${date}.csv`,
    count: subscribers.length,
  };
}
