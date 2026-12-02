/**
 * Date-range parsing for the Testimony admin. All boundaries are computed in
 * the product's reporting timezone (Africa/Lagos, UTC+1, no DST). Pure
 * functions — safe on server and client.
 */

export type RangeKey = "today" | "7d" | "30d" | "all" | "custom";

export type DateRange = {
  key: RangeKey;
  label: string;
  /** Inclusive start; null = all time. */
  from: Date | null;
  /** Inclusive end. */
  to: Date;
  /** Echo of the validated custom inputs (for form defaults). */
  customFrom?: string;
  customTo?: string;
};

const DAY_MS = 24 * 60 * 60 * 1000;
const TZ = "Africa/Lagos";
const TZ_OFFSET = "+01:00";

export function lagosDayKey(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function startOfLagosDay(date: Date): Date {
  return new Date(`${lagosDayKey(date)}T00:00:00${TZ_OFFSET}`);
}

export function endOfLagosDay(date: Date): Date {
  return new Date(`${lagosDayKey(date)}T23:59:59.999${TZ_OFFSET}`);
}

function formatShortDay(date: Date): string {
  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "short",
    timeZone: TZ,
  }).format(date);
}

function parseIsoDate(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;

  const date = new Date(`${value}T00:00:00${TZ_OFFSET}`);
  if (Number.isNaN(date.getTime())) return null;

  // Reject impossible dates (e.g. 2026-02-31).
  return lagosDayKey(date) === value ? date : null;
}

export type RangeParams = {
  range?: string | string[];
  from?: string | string[];
  to?: string | string[];
};

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export function parseDateRange(
  params: RangeParams,
  now: Date = new Date(),
): DateRange {
  const requested = first(params.range);
  const fromParam = first(params.from);
  const toParam = first(params.to);

  if (requested === "custom") {
    const fromDate = fromParam ? parseIsoDate(fromParam) : null;
    const toDate = toParam ? parseIsoDate(toParam) : null;

    if (fromDate && toDate) {
      const swap = fromDate > toDate;
      const start = swap ? toDate : fromDate;
      const end = swap ? fromDate : toDate;
      const startKey = lagosDayKey(start);
      const endKey = lagosDayKey(end);

      return {
        key: "custom",
        label: `${formatShortDay(start)} – ${formatShortDay(end)}`,
        from: startOfLagosDay(start),
        to: endOfLagosDay(end),
        customFrom: startKey,
        customTo: endKey,
      };
    }
  }

  const todayStart = startOfLagosDay(now);

  switch (requested) {
    case "today":
      return { key: "today", label: "Today", from: todayStart, to: now };
    case "7d":
      return {
        key: "7d",
        label: "Last 7 days",
        from: startOfLagosDay(new Date(now.getTime() - 6 * DAY_MS)),
        to: now,
      };
    case "all":
      return { key: "all", label: "All time", from: null, to: now };
    case "30d":
    default:
      return {
        key: "30d",
        label: "Last 30 days",
        from: startOfLagosDay(new Date(now.getTime() - 29 * DAY_MS)),
        to: now,
      };
  }
}

/** Query params that reproduce this range (for links/forms). */
export function rangeSearchParams(range: DateRange): URLSearchParams {
  const params = new URLSearchParams();
  params.set("range", range.key);

  if (range.key === "custom" && range.customFrom && range.customTo) {
    params.set("from", range.customFrom);
    params.set("to", range.customTo);
  }

  return params;
}

export type ChartBucket = "day" | "week";

/**
 * Chart window + granularity for a range. "All time" starts at the earliest
 * recorded data; spans over ~31 days switch to weekly buckets.
 */
export function chartWindow(
  range: DateRange,
  earliest: Date | null,
  now: Date = new Date(),
): { from: Date; bucket: ChartBucket } {
  const fallback = new Date(now.getTime() - 29 * DAY_MS);
  const from = range.from ?? earliest ?? fallback;
  const spanDays = (range.to.getTime() - from.getTime()) / DAY_MS;

  return { from, bucket: spanDays > 31 ? "week" : "day" };
}

/** Mondays (Lagos) for weekly bucket keys, from `from` through `to`. */
export function weekStarts(from: Date, to: Date): Date[] {
  const start = startOfLagosDay(from);
  const weekdayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const weekday = weekdayNames.indexOf(
    new Intl.DateTimeFormat("en-US", {
      weekday: "short",
      timeZone: TZ,
    }).format(start),
  );

  const mondayOffset = (Math.max(0, weekday) + 6) % 7;
  const weeks: Date[] = [];
  let cursor = new Date(start.getTime() - mondayOffset * DAY_MS);

  while (cursor <= to) {
    weeks.push(cursor);
    cursor = new Date(cursor.getTime() + 7 * DAY_MS);
  }

  return weeks;
}

export { formatShortDay };