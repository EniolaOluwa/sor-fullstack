import "server-only";
import { randomBytes, randomInt } from "node:crypto";
import {
  and,
  count,
  desc,
  eq,
  ilike,
  or,
  sql,
  type SQL,
} from "drizzle-orm";
import {
  gatekeeperGroupLabels,
  gatekeeperGroupValues,
  GATEKEEPER_ID_PREFIX,
  GATEKEEPER_PAGE_SIZE,
  type GatekeeperGroup,
} from "@/lib/gatekeeper/constants";
import type {
  GatekeeperListFilters,
} from "@/lib/gatekeeper/filters";
import { db } from "../db/client";
import { gatekeeperRegistrations } from "../db/schema";
import { getKudiSmsConfig } from "../gatekeeper/config";
import type { GatekeeperRegistrationInput } from "../validation";

export type GatekeeperRegistration =
  typeof gatekeeperRegistrations.$inferSelect;

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function randomToken(): string {
  return randomBytes(24).toString("base64url");
}

function generateRegistrationNumber(): string {
  const block = () => String(randomInt(0, 1000)).padStart(3, "0");
  return `${GATEKEEPER_ID_PREFIX}-${block()}-${block()}-${block()}`;
}

function isUniqueViolation(error: unknown): boolean {
  const candidate = error as {
    code?: string;
    cause?: { code?: string };
  } | null;
  return candidate?.code === "23505" || candidate?.cause?.code === "23505";
}

function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, (character) => `\\${character}`);
}

function buildWhere(filters: GatekeeperListFilters): SQL | undefined {
  const conditions: SQL[] = [];

  if (filters.q) {
    const pattern = `%${escapeLike(filters.q)}%`;
    const search = or(
      ilike(gatekeeperRegistrations.fullName, pattern),
      ilike(gatekeeperRegistrations.registrationNumber, pattern),
      ilike(gatekeeperRegistrations.phone, pattern),
      ilike(gatekeeperRegistrations.email, pattern),
      ilike(gatekeeperRegistrations.campus, pattern),
    );
    if (search) conditions.push(search);
  }

  if (filters.group) {
    conditions.push(eq(gatekeeperRegistrations.group, filters.group));
  }
  if (filters.sex) {
    conditions.push(eq(gatekeeperRegistrations.sex, filters.sex));
  }
  if (filters.arrivalDate) {
    conditions.push(
      eq(gatekeeperRegistrations.arrivalDate, filters.arrivalDate),
    );
  }
  if (filters.smsStatus) {
    conditions.push(eq(gatekeeperRegistrations.smsStatus, filters.smsStatus));
  }

  return conditions.length ? and(...conditions) : undefined;
}

async function phoneExists(phone: string): Promise<boolean> {
  const [row] = await db
    .select({ id: gatekeeperRegistrations.id })
    .from(gatekeeperRegistrations)
    .where(eq(gatekeeperRegistrations.phone, phone))
    .limit(1);
  return Boolean(row);
}

export type CreateGatekeeperRegistrationResult =
  | { ok: true; registration: GatekeeperRegistration }
  | { ok: false; reason: "phone_exists" };

export async function createGatekeeperRegistration(
  input: GatekeeperRegistrationInput,
): Promise<CreateGatekeeperRegistrationResult> {
  if (await phoneExists(input.phone)) {
    return { ok: false, reason: "phone_exists" };
  }

  const smsConfigured = Boolean(getKudiSmsConfig());
  let lastError: unknown;

  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      const [registration] = await db
        .insert(gatekeeperRegistrations)
        .values({
          ...input,
          registrationNumber: generateRegistrationNumber(),
          cardToken: randomToken(),
          verifyToken: randomToken(),
          smsStatus: smsConfigured ? "pending" : "not_configured",
        })
        .returning();

      return { ok: true, registration };
    } catch (error) {
      if (!isUniqueViolation(error)) throw error;

      if (await phoneExists(input.phone)) {
        return { ok: false, reason: "phone_exists" };
      }

      // Either a registration number or token collided — extremely unlikely,
      // but a fresh set of values resolves it.
      lastError = error;
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("Could not generate a unique registration number.");
}

export async function getGatekeeperRegistrationById(
  id: string,
): Promise<GatekeeperRegistration | null> {
  if (!UUID_PATTERN.test(id)) return null;

  const [row] = await db
    .select()
    .from(gatekeeperRegistrations)
    .where(eq(gatekeeperRegistrations.id, id))
    .limit(1);

  return row ?? null;
}

export async function getGatekeeperRegistrationByCardToken(
  token: string,
): Promise<GatekeeperRegistration | null> {
  if (!token || token.length > 200) return null;

  const [row] = await db
    .select()
    .from(gatekeeperRegistrations)
    .where(eq(gatekeeperRegistrations.cardToken, token))
    .limit(1);

  return row ?? null;
}

export async function getGatekeeperRegistrationByVerifyToken(
  token: string,
): Promise<GatekeeperRegistration | null> {
  if (!token || token.length > 200) return null;

  const [row] = await db
    .select()
    .from(gatekeeperRegistrations)
    .where(eq(gatekeeperRegistrations.verifyToken, token))
    .limit(1);

  return row ?? null;
}

export type UpdateGatekeeperRegistrationResult =
  | { ok: true; registration: GatekeeperRegistration }
  | { ok: false; reason: "not_found" | "phone_exists" };

export async function updateGatekeeperRegistration(
  id: string,
  input: GatekeeperRegistrationInput,
): Promise<UpdateGatekeeperRegistrationResult> {
  if (!UUID_PATTERN.test(id)) return { ok: false, reason: "not_found" };

  try {
    const [registration] = await db
      .update(gatekeeperRegistrations)
      .set({ ...input, updatedAt: new Date() })
      .where(eq(gatekeeperRegistrations.id, id))
      .returning();

    return registration
      ? { ok: true, registration }
      : { ok: false, reason: "not_found" };
  } catch (error) {
    if (isUniqueViolation(error)) {
      return { ok: false, reason: "phone_exists" };
    }
    throw error;
  }
}

export async function deleteGatekeeperRegistration(id: string): Promise<boolean> {
  if (!UUID_PATTERN.test(id)) return false;

  const rows = await db
    .delete(gatekeeperRegistrations)
    .where(eq(gatekeeperRegistrations.id, id))
    .returning({ id: gatekeeperRegistrations.id });

  return rows.length > 0;
}

export type GatekeeperListResult = {
  rows: GatekeeperRegistration[];
  total: number;
  page: number;
  pageCount: number;
};

export async function listGatekeeperRegistrations(
  filters: GatekeeperListFilters,
): Promise<GatekeeperListResult> {
  const where = buildWhere(filters);

  const [totalRow] = await db
    .select({ value: count() })
    .from(gatekeeperRegistrations)
    .where(where);
  const total = Number(totalRow?.value ?? 0);
  const pageCount = Math.max(1, Math.ceil(total / GATEKEEPER_PAGE_SIZE));
  const page = Math.min(Math.max(1, filters.page), pageCount);

  const rows = await db
    .select()
    .from(gatekeeperRegistrations)
    .where(where)
    .orderBy(desc(gatekeeperRegistrations.createdAt), desc(gatekeeperRegistrations.id))
    .limit(GATEKEEPER_PAGE_SIZE)
    .offset((page - 1) * GATEKEEPER_PAGE_SIZE);

  return { rows, total, page, pageCount };
}

export async function listGatekeeperRegistrationsForExport(
  filters: GatekeeperListFilters,
): Promise<GatekeeperRegistration[]> {
  return db
    .select()
    .from(gatekeeperRegistrations)
    .where(buildWhere(filters))
    .orderBy(
      desc(gatekeeperRegistrations.createdAt),
      desc(gatekeeperRegistrations.id),
    );
}

export async function listRecentGatekeeperRegistrations(
  limit = 5,
): Promise<GatekeeperRegistration[]> {
  return db
    .select()
    .from(gatekeeperRegistrations)
    .orderBy(desc(gatekeeperRegistrations.createdAt), desc(gatekeeperRegistrations.id))
    .limit(limit);
}

export type GatekeeperDailyCount = {
  date: string;
  count: number;
};

export type GatekeeperGroupCount = {
  group: GatekeeperGroup;
  label: string;
  count: number;
  percent: number;
};

export type GatekeeperStats = {
  /** All registrations — used as the denominator for shares. */
  total: number;
  femaleCount: number;
  /** Female share of all registrations, rounded to a whole percentage. */
  femalePercent: number;
  /** Submissions grouped by Lagos calendar day of `createdAt`. */
  registeredByDay: GatekeeperDailyCount[];
  /** Arrivals grouped by the selected Date of Arrival. */
  arrivalsByDay: GatekeeperDailyCount[];
  byGroup: GatekeeperGroupCount[];
};

/**
 * Largest-remainder allocation so rounded integer shares add up to 100.
 */
function allocateGroupPercents(counts: number[], total: number): number[] {
  if (total <= 0) return counts.map(() => 0);

  const raw = counts.map((value) => (value / total) * 100);
  const floors = raw.map((value) => Math.floor(value));
  const remaining = 100 - floors.reduce((sum, value) => sum + value, 0);
  const ranked = raw
    .map((value, index) => ({ index, remainder: value - floors[index] }))
    .sort(
      (a, b) => b.remainder - a.remainder || a.index - b.index,
    );

  const allocated = [...floors];
  for (let index = 0; index < remaining; index += 1) {
    allocated[ranked[index % ranked.length].index] += 1;
  }
  return allocated;
}

export async function getGatekeeperStats(): Promise<GatekeeperStats> {
  const registeredDay = sql<string>`to_char(${gatekeeperRegistrations.createdAt} AT TIME ZONE 'Africa/Lagos', 'YYYY-MM-DD')`;

  const [totalRow, sexRows, registeredRows, arrivalRows, groupRows] =
    await Promise.all([
      db.select({ value: count() }).from(gatekeeperRegistrations),
      db
        .select({
          sex: gatekeeperRegistrations.sex,
          value: count(),
        })
        .from(gatekeeperRegistrations)
        .groupBy(gatekeeperRegistrations.sex),
      db
        .select({
          date: registeredDay,
          value: count(),
        })
        .from(gatekeeperRegistrations)
        .groupBy(registeredDay)
        .orderBy(registeredDay),
      db
        .select({
          date: gatekeeperRegistrations.arrivalDate,
          value: count(),
        })
        .from(gatekeeperRegistrations)
        .groupBy(gatekeeperRegistrations.arrivalDate)
        .orderBy(gatekeeperRegistrations.arrivalDate),
      db
        .select({
          group: gatekeeperRegistrations.group,
          value: count(),
        })
        .from(gatekeeperRegistrations)
        .groupBy(gatekeeperRegistrations.group),
    ]);

  const total = Number(totalRow[0]?.value ?? 0);
  const femaleCount = Number(
    sexRows.find((row) => row.sex === "female")?.value ?? 0,
  );
  const femalePercent =
    total > 0 ? Math.round((femaleCount / total) * 100) : 0;

  const groupCounts = new Map<GatekeeperGroup, number>();
  for (const row of groupRows) {
    groupCounts.set(row.group, Number(row.value));
  }

  const orderedCounts = gatekeeperGroupValues.map(
    (group) => groupCounts.get(group) ?? 0,
  );
  const orderedPercents = allocateGroupPercents(orderedCounts, total);
  const byGroup: GatekeeperGroupCount[] = gatekeeperGroupValues.map(
    (group, index) => ({
      group,
      label: gatekeeperGroupLabels[group],
      count: orderedCounts[index],
      percent: orderedPercents[index],
    }),
  );

  return {
    total,
    femaleCount,
    femalePercent,
    registeredByDay: registeredRows.map((row) => ({
      date: row.date,
      count: Number(row.value),
    })),
    arrivalsByDay: arrivalRows.map((row) => ({
      date: row.date,
      count: Number(row.value),
    })),
    byGroup,
  };
}

/** Marks an SMS attempt as in flight and increments the attempt counter. */
export async function beginGatekeeperSmsAttempt(
  id: string,
): Promise<number | null> {
  const [row] = await db
    .update(gatekeeperRegistrations)
    .set({
      smsStatus: "pending",
      smsError: null,
      smsAttempts: sql`${gatekeeperRegistrations.smsAttempts} + 1`,
      updatedAt: new Date(),
    })
    .where(eq(gatekeeperRegistrations.id, id))
    .returning({ attempts: gatekeeperRegistrations.smsAttempts });

  return row?.attempts ?? null;
}

export async function recordGatekeeperSmsAccepted(
  id: string,
  messageId: string | null,
): Promise<void> {
  await db
    .update(gatekeeperRegistrations)
    .set({
      smsStatus: "accepted",
      smsMessageId: messageId,
      smsError: null,
      smsSentAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(gatekeeperRegistrations.id, id));
}

export async function recordGatekeeperSmsFailed(
  id: string,
  error: string,
  messageId: string | null = null,
): Promise<void> {
  await db
    .update(gatekeeperRegistrations)
    .set({
      smsStatus: "failed",
      smsError: error.slice(0, 500),
      smsMessageId: messageId,
      updatedAt: new Date(),
    })
    .where(eq(gatekeeperRegistrations.id, id));
}

export async function recordGatekeeperSmsNotConfigured(
  id: string,
): Promise<void> {
  await db
    .update(gatekeeperRegistrations)
    .set({
      smsStatus: "not_configured",
      smsError: null,
      updatedAt: new Date(),
    })
    .where(eq(gatekeeperRegistrations.id, id));
}