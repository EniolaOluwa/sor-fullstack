import "server-only";
import { randomBytes, randomInt } from "node:crypto";
import {
  and,
  asc,
  count,
  desc,
  eq,
  ilike,
  inArray,
  isNull,
  lt,
  or,
  sql,
  type SQL,
} from "drizzle-orm";
import {
  gatekeeperBibleStudyGroupLabel,
  gatekeeperBibleStudyGroupValues,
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
import {
  getGatekeeperProgramUrl,
  getKudiSmsConfig,
  getResendConfig,
} from "../gatekeeper/config";
import { publishGatekeeperRegistrationWelcome } from "../gatekeeper/registration-events";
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
    conditions.push(
      eq(gatekeeperRegistrations.groupSmsStatus, filters.smsStatus),
    );
  }
  if (filters.emailStatus) {
    conditions.push(eq(gatekeeperRegistrations.emailStatus, filters.emailStatus));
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

/** Serialises Bible-study-group allocation across concurrent registrations. */
const GATEKEEPER_BIBLE_GROUP_LOCK = 736492011;

function pickBalancedBibleStudyGroup(counts: Map<number, number>): number {
  let selected = 1;
  let smallest = Number.POSITIVE_INFINITY;

  for (const group of gatekeeperBibleStudyGroupValues) {
    const size = counts.get(group) ?? 0;
    if (size < smallest) {
      smallest = size;
      selected = group;
    }
  }

  return selected;
}

export async function createGatekeeperRegistration(
  input: GatekeeperRegistrationInput,
): Promise<CreateGatekeeperRegistrationResult> {
  if (await phoneExists(input.phone)) {
    return { ok: false, reason: "phone_exists" };
  }

  const programUrl = getGatekeeperProgramUrl();
  const smsReady = Boolean(getKudiSmsConfig()) && Boolean(programUrl);
  const emailReady = Boolean(getResendConfig()) && Boolean(programUrl);
  let lastError: unknown;

  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      const result = await db.transaction(async (tx) => {
        // The lock is held until commit, so the count and insert below see a
        // stable snapshot and parallel registrations cannot pick the same gap.
        await tx.execute(
          sql`select pg_advisory_xact_lock(${GATEKEEPER_BIBLE_GROUP_LOCK})`,
        );

        const [existingPhone] = await tx
          .select({ id: gatekeeperRegistrations.id })
          .from(gatekeeperRegistrations)
          .where(eq(gatekeeperRegistrations.phone, input.phone))
          .limit(1);
        if (existingPhone) {
          return { ok: false, reason: "phone_exists" } as const;
        }

        const groupRows = await tx
          .select({
            group: gatekeeperRegistrations.bibleStudyGroup,
            value: count(),
          })
          .from(gatekeeperRegistrations)
          .groupBy(gatekeeperRegistrations.bibleStudyGroup);
        const groupCounts = new Map<number, number>();
        for (const row of groupRows) {
          groupCounts.set(row.group, Number(row.value));
        }
        const bibleStudyGroup = pickBalancedBibleStudyGroup(groupCounts);
        const [registration] = await tx
          .insert(gatekeeperRegistrations)
          .values({
            ...input,
            bibleStudyGroup,
            registrationNumber: generateRegistrationNumber(),
            cardToken: randomToken(),
            verifyToken: randomToken(),
            smsStatus: smsReady ? "pending" : "not_configured",
            groupSmsStatus: smsReady ? "pending" : "not_configured",
            emailStatus: emailReady ? "pending" : "not_configured",
          })
          .returning();

        return { ok: true, registration } as const;
      });

      if (!result.ok) {
        return { ok: false, reason: "phone_exists" };
      }

      // Commit has succeeded, so the registration is real. This is best-effort
      // and never throws; live displays welcome the participant immediately.
      await publishGatekeeperRegistrationWelcome(result.registration.fullName);
      return { ok: true, registration: result.registration };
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

export type GatekeeperBibleGroupCount = {
  group: number;
  label: string;
  count: number;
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
  byBibleStudyGroup: GatekeeperBibleGroupCount[];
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

  const [
    totalRow,
    sexRows,
    registeredRows,
    arrivalRows,
    groupRows,
    bibleGroupRows,
  ] = await Promise.all([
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
      db
        .select({
          group: gatekeeperRegistrations.bibleStudyGroup,
          value: count(),
        })
        .from(gatekeeperRegistrations)
        .groupBy(gatekeeperRegistrations.bibleStudyGroup),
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

  const bibleGroupCounts = new Map<number, number>();
  for (const row of bibleGroupRows) {
    bibleGroupCounts.set(row.group, Number(row.value));
  }
  const byBibleStudyGroup: GatekeeperBibleGroupCount[] =
    gatekeeperBibleStudyGroupValues.map((group) => ({
      group,
      label: gatekeeperBibleStudyGroupLabel(group),
      count: bibleGroupCounts.get(group) ?? 0,
    }));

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
    byBibleStudyGroup,
  };
}

export type GatekeeperGroupSmsStats = {
  total: number;
  accepted: number;
  /** Queued or currently claimed by a sender. */
  pending: number;
  failed: number;
  notConfigured: number;
  /** Legacy rows that have never been queued for the assignment SMS. */
  notQueued: number;
  /** Everyone who has not yet accepted the assignment SMS. */
  needsSend: number;
};

export async function getGatekeeperGroupSmsStats(): Promise<GatekeeperGroupSmsStats> {
  const [row] = await db
    .select({
      total: count(),
      accepted:
        sql<number>`count(*) filter (where ${gatekeeperRegistrations.groupSmsStatus} = 'accepted')`.mapWith(
          Number,
        ),
      pending:
        sql<number>`count(*) filter (where ${gatekeeperRegistrations.groupSmsStatus} in ('pending', 'sending'))`.mapWith(
          Number,
        ),
      failed:
        sql<number>`count(*) filter (where ${gatekeeperRegistrations.groupSmsStatus} = 'failed')`.mapWith(
          Number,
        ),
      notConfigured:
        sql<number>`count(*) filter (where ${gatekeeperRegistrations.groupSmsStatus} = 'not_configured')`.mapWith(
          Number,
        ),
    })
    .from(gatekeeperRegistrations);

  const total = Number(row?.total ?? 0);
  const accepted = Number(row?.accepted ?? 0);
  const pending = Number(row?.pending ?? 0);
  const failed = Number(row?.failed ?? 0);
  const notConfigured = Number(row?.notConfigured ?? 0);

  return {
    total,
    accepted,
    pending,
    failed,
    notConfigured,
    notQueued: Math.max(0, total - accepted - pending - failed - notConfigured),
    needsSend: Math.max(0, total - accepted),
  };
}

/**
 * Queues every registration that has not accepted the assignment SMS yet.
 * Accepted rows are never touched; pending/sending rows are left to the
 * claimer so an in-flight message cannot be sent twice.
 */
export async function prepareGatekeeperGroupSmsBatch(): Promise<number> {
  const rows = await db
    .update(gatekeeperRegistrations)
    .set({
      groupSmsStatus: "pending",
      groupSmsClaimedAt: null,
      groupSmsError: null,
      smsStatus: "pending",
      smsError: null,
      updatedAt: new Date(),
    })
    .where(
      or(
        isNull(gatekeeperRegistrations.groupSmsStatus),
        inArray(gatekeeperRegistrations.groupSmsStatus, [
          "failed",
          "not_configured",
        ]),
      ),
    )
    .returning({ id: gatekeeperRegistrations.id });

  return rows.length;
}

/** Re-queues one registration even if it previously accepted (manual resend). */
export async function requeueGatekeeperGroupSms(id: string): Promise<boolean> {
  if (!UUID_PATTERN.test(id)) return false;

  const rows = await db
    .update(gatekeeperRegistrations)
    .set({
      groupSmsStatus: "pending",
      groupSmsClaimedAt: null,
      groupSmsError: null,
      smsStatus: "pending",
      smsError: null,
      updatedAt: new Date(),
    })
    .where(eq(gatekeeperRegistrations.id, id))
    .returning({ id: gatekeeperRegistrations.id });

  return rows.length > 0;
}

type ClaimGroupSmsOptions = {
  limit: number;
  registrationId?: string;
};

/**
 * Atomically claims queued rows (or stale in-flight rows after a crash) so
 * parallel senders can never deliver the same message.
 */
export async function claimGatekeeperGroupSmsBatch({
  limit,
  registrationId,
}: ClaimGroupSmsOptions): Promise<GatekeeperRegistration[]> {
  const staleBefore = new Date(Date.now() - 2 * 60 * 1000);

  return db.transaction(async (tx) => {
    const claimable = registrationId
      ? and(
          eq(gatekeeperRegistrations.id, registrationId),
          or(
            eq(gatekeeperRegistrations.groupSmsStatus, "pending"),
            and(
              eq(gatekeeperRegistrations.groupSmsStatus, "sending"),
              or(
                isNull(gatekeeperRegistrations.groupSmsClaimedAt),
                lt(gatekeeperRegistrations.groupSmsClaimedAt, staleBefore),
              ),
            ),
          ),
        )
      : or(
          eq(gatekeeperRegistrations.groupSmsStatus, "pending"),
          and(
            eq(gatekeeperRegistrations.groupSmsStatus, "sending"),
            or(
              isNull(gatekeeperRegistrations.groupSmsClaimedAt),
              lt(gatekeeperRegistrations.groupSmsClaimedAt, staleBefore),
            ),
          ),
        );

    const candidates = await tx
      .select({ id: gatekeeperRegistrations.id })
      .from(gatekeeperRegistrations)
      .where(claimable)
      .orderBy(
        asc(gatekeeperRegistrations.createdAt),
        asc(gatekeeperRegistrations.id),
      )
      .limit(limit)
      .for("update", { skipLocked: true });

    if (candidates.length === 0) return [];

    const now = new Date();
    return tx
      .update(gatekeeperRegistrations)
      .set({
        groupSmsStatus: "sending",
        groupSmsClaimedAt: now,
        groupSmsAttempts: sql`${gatekeeperRegistrations.groupSmsAttempts} + 1`,
        smsAttempts: sql`${gatekeeperRegistrations.smsAttempts} + 1`,
        updatedAt: now,
      })
      .where(
        inArray(
          gatekeeperRegistrations.id,
          candidates.map((row) => row.id),
        ),
      )
      .returning();
  });
}

export async function recordGatekeeperGroupSmsAccepted(
  id: string,
  messageId: string | null,
): Promise<void> {
  const now = new Date();
  await db
    .update(gatekeeperRegistrations)
    .set({
      groupSmsStatus: "accepted",
      groupSmsMessageId: messageId,
      groupSmsError: null,
      groupSmsSentAt: now,
      groupSmsClaimedAt: null,
      smsStatus: "accepted",
      smsMessageId: messageId,
      smsError: null,
      smsSentAt: now,
      updatedAt: now,
    })
    .where(eq(gatekeeperRegistrations.id, id));
}

export async function recordGatekeeperGroupSmsFailed(
  id: string,
  error: string,
  messageId: string | null = null,
): Promise<void> {
  await db
    .update(gatekeeperRegistrations)
    .set({
      groupSmsStatus: "failed",
      groupSmsError: error.slice(0, 500),
      groupSmsMessageId: messageId,
      groupSmsClaimedAt: null,
      smsStatus: "failed",
      smsError: error.slice(0, 500),
      smsMessageId: messageId,
      updatedAt: new Date(),
    })
    .where(eq(gatekeeperRegistrations.id, id));
}

export async function recordGatekeeperGroupSmsNotConfigured(
  id: string,
): Promise<void> {
  await db
    .update(gatekeeperRegistrations)
    .set({
      groupSmsStatus: "not_configured",
      groupSmsError: null,
      groupSmsClaimedAt: null,
      smsStatus: "not_configured",
      smsError: null,
      updatedAt: new Date(),
    })
    .where(eq(gatekeeperRegistrations.id, id));
}

export type GatekeeperEmailStats = GatekeeperGroupSmsStats;

export async function getGatekeeperEmailStats(): Promise<GatekeeperEmailStats> {
  const [row] = await db
    .select({
      total: count(),
      accepted:
        sql<number>`count(*) filter (where ${gatekeeperRegistrations.emailStatus} = 'accepted')`.mapWith(
          Number,
        ),
      pending:
        sql<number>`count(*) filter (where ${gatekeeperRegistrations.emailStatus} in ('pending', 'sending'))`.mapWith(
          Number,
        ),
      failed:
        sql<number>`count(*) filter (where ${gatekeeperRegistrations.emailStatus} = 'failed')`.mapWith(
          Number,
        ),
      notConfigured:
        sql<number>`count(*) filter (where ${gatekeeperRegistrations.emailStatus} = 'not_configured')`.mapWith(
          Number,
        ),
    })
    .from(gatekeeperRegistrations);

  const total = Number(row?.total ?? 0);
  const accepted = Number(row?.accepted ?? 0);
  const pending = Number(row?.pending ?? 0);
  const failed = Number(row?.failed ?? 0);
  const notConfigured = Number(row?.notConfigured ?? 0);

  return {
    total,
    accepted,
    pending,
    failed,
    notConfigured,
    notQueued: Math.max(0, total - accepted - pending - failed - notConfigured),
    needsSend: Math.max(0, total - accepted),
  };
}

/**
 * Queues every registration that has not accepted the assignment email yet.
 * Accepted rows are never touched; pending/sending rows are left to the
 * claimer so in-flight messages cannot be sent twice.
 */
export async function prepareGatekeeperEmailBatch(): Promise<number> {
  const rows = await db
    .update(gatekeeperRegistrations)
    .set({
      emailStatus: "pending",
      emailClaimedAt: null,
      emailError: null,
      updatedAt: new Date(),
    })
    .where(
      or(
        isNull(gatekeeperRegistrations.emailStatus),
        inArray(gatekeeperRegistrations.emailStatus, [
          "failed",
          "not_configured",
        ]),
      ),
    )
    .returning({ id: gatekeeperRegistrations.id });

  return rows.length;
}

/** Re-queues one registration even if it previously accepted (manual resend). */
export async function requeueGatekeeperEmail(id: string): Promise<boolean> {
  if (!UUID_PATTERN.test(id)) return false;

  const rows = await db
    .update(gatekeeperRegistrations)
    .set({
      emailStatus: "pending",
      emailClaimedAt: null,
      emailError: null,
      updatedAt: new Date(),
    })
    .where(eq(gatekeeperRegistrations.id, id))
    .returning({ id: gatekeeperRegistrations.id });

  return rows.length > 0;
}

type ClaimEmailOptions = {
  limit: number;
  registrationId?: string;
};

/** Atomically claims queued email rows (or stale in-flight rows). */
export async function claimGatekeeperEmailBatch({
  limit,
  registrationId,
}: ClaimEmailOptions): Promise<GatekeeperRegistration[]> {
  const staleBefore = new Date(Date.now() - 2 * 60 * 1000);

  return db.transaction(async (tx) => {
    const claimableBase = or(
      eq(gatekeeperRegistrations.emailStatus, "pending"),
      and(
        eq(gatekeeperRegistrations.emailStatus, "sending"),
        or(
          isNull(gatekeeperRegistrations.emailClaimedAt),
          lt(gatekeeperRegistrations.emailClaimedAt, staleBefore),
        ),
      ),
    );
    const claimable = registrationId
      ? and(eq(gatekeeperRegistrations.id, registrationId), claimableBase)
      : claimableBase;

    const candidates = await tx
      .select({ id: gatekeeperRegistrations.id })
      .from(gatekeeperRegistrations)
      .where(claimable)
      .orderBy(
        asc(gatekeeperRegistrations.createdAt),
        asc(gatekeeperRegistrations.id),
      )
      .limit(limit)
      .for("update", { skipLocked: true });

    if (candidates.length === 0) return [];

    const now = new Date();
    return tx
      .update(gatekeeperRegistrations)
      .set({
        emailStatus: "sending",
        emailClaimedAt: now,
        emailAttempts: sql`${gatekeeperRegistrations.emailAttempts} + 1`,
        updatedAt: now,
      })
      .where(
        inArray(
          gatekeeperRegistrations.id,
          candidates.map((row) => row.id),
        ),
      )
      .returning();
  });
}

export async function recordGatekeeperEmailAccepted(
  id: string,
  messageId: string | null,
): Promise<void> {
  const now = new Date();
  await db
    .update(gatekeeperRegistrations)
    .set({
      emailStatus: "accepted",
      emailMessageId: messageId,
      emailError: null,
      emailSentAt: now,
      emailClaimedAt: null,
      updatedAt: now,
    })
    .where(eq(gatekeeperRegistrations.id, id));
}

export async function recordGatekeeperEmailFailed(
  id: string,
  error: string,
): Promise<void> {
  await db
    .update(gatekeeperRegistrations)
    .set({
      emailStatus: "failed",
      emailError: error.slice(0, 500),
      emailClaimedAt: null,
      updatedAt: new Date(),
    })
    .where(eq(gatekeeperRegistrations.id, id));
}

export async function recordGatekeeperEmailNotConfigured(
  id: string,
): Promise<void> {
  await db
    .update(gatekeeperRegistrations)
    .set({
      emailStatus: "not_configured",
      emailError: null,
      emailClaimedAt: null,
      updatedAt: new Date(),
    })
    .where(eq(gatekeeperRegistrations.id, id));
}