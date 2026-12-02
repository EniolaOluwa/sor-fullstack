import "server-only";
import { revalidateTag } from "next/cache";
import { and, count, desc, eq, gte, lte } from "drizzle-orm";
import { db } from "../db/client";
import {
  testimonies,
  testimonyPrograms,
  type NewTestimony,
  type Testimony,
  type TestimonyKind,
} from "../db/schema";

/**
 * Testimony product reads/writes. Submissions are public (the only mutations
 * that are not admin-guarded — the `/testimony` page is the only writer), so
 * there is no cached public read: testimonies are only ever listed in the
 * product's own admin, which uses the uncached reads below.
 */

export type TestimonyWithProgram = Testimony & {
  programName: string | null;
};

export type TestimonyFilters = {
  kind?: TestimonyKind;
  /** Inclusive start; null/omitted = all time. */
  from?: Date | null;
  /** Inclusive end. */
  to?: Date;
  limit?: number;
};

export type TestimonyKindCounts = {
  all: number;
  text: number;
  video: number;
};

export function testimoniesTag() {
  return "testimonies";
}

function whereClause({ kind, from, to }: TestimonyFilters) {
  return and(
    kind ? eq(testimonies.kind, kind) : undefined,
    from ? gte(testimonies.createdAt, from) : undefined,
    to ? lte(testimonies.createdAt, to) : undefined,
  );
}

export async function createTestimony(
  values: NewTestimony,
): Promise<Testimony> {
  const [row] = await db.insert(testimonies).values(values).returning();

  revalidateTag(testimoniesTag(), "max");
  return row;
}

export async function listTestimonies(
  filters: TestimonyFilters = {},
): Promise<TestimonyWithProgram[]> {
  const rows = await db
    .select({ testimony: testimonies, programName: testimonyPrograms.name })
    .from(testimonies)
    .leftJoin(
      testimonyPrograms,
      eq(testimonies.programId, testimonyPrograms.id),
    )
    .where(whereClause(filters))
    .orderBy(desc(testimonies.createdAt))
    .limit(filters.limit ?? 200);

  return rows.map((row) => ({
    ...row.testimony,
    programName: row.programName,
  }));
}

export async function countTestimonies(
  filters: TestimonyFilters = {},
): Promise<number> {
  const [row] = await db
    .select({ value: count() })
    .from(testimonies)
    .where(whereClause(filters));

  return Number(row?.value ?? 0);
}

export async function countTestimoniesByKind(
  filters: { from?: Date | null; to?: Date } = {},
): Promise<TestimonyKindCounts> {
  const rows = await db
    .select({ kind: testimonies.kind, value: count() })
    .from(testimonies)
    .where(whereClause({ from: filters.from, to: filters.to }))
    .groupBy(testimonies.kind);

  const counts: TestimonyKindCounts = { all: 0, text: 0, video: 0 };

  for (const row of rows) {
    const value = Number(row.value);
    counts.all += value;
    if (row.kind === "text") counts.text = value;
    if (row.kind === "video") counts.video = value;
  }

  return counts;
}

export async function findTestimonyByVideoPublicId(
  videoPublicId: string,
): Promise<Testimony | null> {
  const [row] = await db
    .select()
    .from(testimonies)
    .where(eq(testimonies.videoPublicId, videoPublicId))
    .limit(1);

  return row ?? null;
}

export async function deleteTestimony(
  id: string,
): Promise<Testimony | null> {
  const [row] = await db
    .delete(testimonies)
    .where(eq(testimonies.id, id))
    .returning();

  revalidateTag(testimoniesTag(), "max");
  return row ?? null;
}