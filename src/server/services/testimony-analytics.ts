import "server-only";
import {
  and,
  asc,
  count,
  countDistinct,
  desc,
  eq,
  gte,
  lte,
  sql,
} from "drizzle-orm";
import {
  formatShortDay,
  lagosDayKey,
  startOfLagosDay,
  weekStarts,
  chartWindow,
  type ChartBucket,
  type DateRange,
} from "@/lib/admin-range";
import { db } from "../db/client";
import {
  testimonies,
  testimonyPrograms,
  testimonyVisits,
  type NewTestimonyVisit,
} from "../db/schema";

/**
 * Analytics for the standalone Testimony product. Deliberately uncached — the
 * product admin reflects the latest rows on every request. All views accept a
 * date range; the daily series switches to weekly buckets for long spans.
 */

const TZ = "Africa/Lagos";
const DAY_MS = 24 * 60 * 60 * 1000;

export type PlaceBreakdown = {
  label: string;
  pageViews: number;
  visitors: number;
};

export type ProgramBreakdown = {
  label: string;
  submissions: number;
};

export type TestimonyStatsPoint = {
  /** Stable bucket key (YYYY-MM-DD of the day or week start). */
  key: string;
  label: string;
  visitors: number;
  submissions: number;
};

export type TestimonyAnalytics = {
  pageViews: number;
  visitors: number;
  submissions: number;
  avgVisitorsPerDay: number;
  bucket: ChartBucket;
  daily: TestimonyStatsPoint[];
  byCountry: PlaceBreakdown[];
  byCity: PlaceBreakdown[];
  byProgram: ProgramBreakdown[];
};

export async function recordTestimonyVisit(values: NewTestimonyVisit) {
  await db.insert(testimonyVisits).values(values);
}

function visitRangeWhere(range: DateRange) {
  return and(
    range.from ? gte(testimonyVisits.createdAt, range.from) : undefined,
    lte(testimonyVisits.createdAt, range.to),
  );
}

function submissionRangeWhere(range: DateRange) {
  return and(
    range.from ? gte(testimonies.createdAt, range.from) : undefined,
    lte(testimonies.createdAt, range.to),
  );
}

function pickEarlier(a: Date | undefined, b: Date | undefined): Date | null {
  if (!a) return b ?? null;
  if (!b) return a;
  return a < b ? a : b;
}

function toPlaceBreakdown(
  rows: { label: string | null; pageViews: number; visitors: number }[],
): PlaceBreakdown[] {
  return rows.map((row) => ({
    label: row.label ?? "Unknown",
    pageViews: Number(row.pageViews),
    visitors: Number(row.visitors),
  }));
}

export async function getTestimonyAnalytics(
  range: DateRange,
): Promise<TestimonyAnalytics> {
  const now = new Date();

  const [earliestVisit, earliestTestimony] = await Promise.all([
    db
      .select({ createdAt: testimonyVisits.createdAt })
      .from(testimonyVisits)
      .orderBy(asc(testimonyVisits.createdAt))
      .limit(1),
    db
      .select({ createdAt: testimonies.createdAt })
      .from(testimonies)
      .orderBy(asc(testimonies.createdAt))
      .limit(1),
  ]);

  const window = chartWindow(
    range,
    pickEarlier(earliestVisit[0]?.createdAt, earliestTestimony[0]?.createdAt),
    now,
  );
  const bucket = window.bucket;

  const visitBucket =
    bucket === "week"
      ? sql<string>`to_char(date_trunc('week', timezone(${TZ}, ${testimonyVisits.createdAt}))::date, 'YYYY-MM-DD')`
      : sql<string>`to_char(timezone(${TZ}, ${testimonyVisits.createdAt})::date, 'YYYY-MM-DD')`;
  const submissionBucket =
    bucket === "week"
      ? sql<string>`to_char(date_trunc('week', timezone(${TZ}, ${testimonies.createdAt}))::date, 'YYYY-MM-DD')`
      : sql<string>`to_char(timezone(${TZ}, ${testimonies.createdAt})::date, 'YYYY-MM-DD')`;

  const [totals, submissionCount, dailyVisits, dailySubmissions, byCountry, byCity, byProgram] =
    await Promise.all([
      db
        .select({
          pageViews: count(),
          visitors: countDistinct(testimonyVisits.visitorId),
        })
        .from(testimonyVisits)
        .where(visitRangeWhere(range)),
      db
        .select({ value: count() })
        .from(testimonies)
        .where(submissionRangeWhere(range)),
      db
        .select({
          bucket: visitBucket,
          visitors: countDistinct(testimonyVisits.visitorId),
        })
        .from(testimonyVisits)
        .where(
          and(
            gte(testimonyVisits.createdAt, window.from),
            lte(testimonyVisits.createdAt, range.to),
          ),
        )
        .groupBy(sql`1`)
        .orderBy(sql`1`),
      db
        .select({ bucket: submissionBucket, value: count() })
        .from(testimonies)
        .where(
          and(
            gte(testimonies.createdAt, window.from),
            lte(testimonies.createdAt, range.to),
          ),
        )
        .groupBy(sql`1`)
        .orderBy(sql`1`),
      db
        .select({
          label: sql<string | null>`coalesce(${testimonyVisits.country}, 'Unknown')`,
          pageViews: count(),
          visitors: countDistinct(testimonyVisits.visitorId),
        })
        .from(testimonyVisits)
        .where(visitRangeWhere(range))
        .groupBy(sql`coalesce(${testimonyVisits.country}, 'Unknown')`)
        .orderBy(desc(countDistinct(testimonyVisits.visitorId)))
        .limit(12),
      db
        .select({
          label: sql<string | null>`coalesce(nullif(concat_ws(', ', ${testimonyVisits.city}, ${testimonyVisits.country}), ''), 'Unknown')`,
          pageViews: count(),
          visitors: countDistinct(testimonyVisits.visitorId),
        })
        .from(testimonyVisits)
        .where(visitRangeWhere(range))
        .groupBy(
          sql`coalesce(nullif(concat_ws(', ', ${testimonyVisits.city}, ${testimonyVisits.country}), ''), 'Unknown')`,
        )
        .orderBy(desc(countDistinct(testimonyVisits.visitorId)))
        .limit(12),
      db
        .select({
          label: sql<string | null>`coalesce(${testimonyPrograms.name}, 'No program')`,
          submissions: count(),
        })
        .from(testimonies)
        .leftJoin(
          testimonyPrograms,
          eq(testimonies.programId, testimonyPrograms.id),
        )
        .where(submissionRangeWhere(range))
        .groupBy(sql`coalesce(${testimonyPrograms.name}, 'No program')`)
        .orderBy(desc(count()))
        .limit(8),
    ]);

  const points: TestimonyStatsPoint[] = [];

  if (bucket === "week") {
    for (const monday of weekStarts(window.from, range.to)) {
      points.push({
        key: lagosDayKey(monday),
        label: formatShortDay(monday),
        visitors: 0,
        submissions: 0,
      });
    }
  } else {
    const start = startOfLagosDay(window.from);
    for (let cursor = start; cursor <= range.to; cursor = new Date(cursor.getTime() + DAY_MS)) {
      points.push({
        key: lagosDayKey(cursor),
        label: formatShortDay(cursor),
        visitors: 0,
        submissions: 0,
      });
    }
  }

  const pointIndex = new Map(points.map((point, index) => [point.key, index]));

  for (const row of dailyVisits) {
    const index = pointIndex.get(row.bucket);
    if (index !== undefined) points[index].visitors = Number(row.visitors);
  }

  for (const row of dailySubmissions) {
    const index = pointIndex.get(row.bucket);
    if (index !== undefined) points[index].submissions = Number(row.value);
  }

  const visitors = Number(totals[0]?.visitors ?? 0);
  const rangeStart = range.from ?? window.from;
  const dayCount = Math.max(
    1,
    Math.floor((range.to.getTime() - rangeStart.getTime()) / DAY_MS) + 1,
  );

  return {
    pageViews: Number(totals[0]?.pageViews ?? 0),
    visitors,
    submissions: Number(submissionCount[0]?.value ?? 0),
    avgVisitorsPerDay: Math.round(visitors / dayCount),
    bucket,
    daily: points,
    byCountry: toPlaceBreakdown(byCountry),
    byCity: toPlaceBreakdown(byCity),
    byProgram: byProgram.map((row) => ({
      label: row.label ?? "No program",
      submissions: Number(row.submissions),
    })),
  };
}