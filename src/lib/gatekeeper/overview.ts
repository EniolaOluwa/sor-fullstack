export type GatekeeperDailyPoint = {
  date: string;
  count: number;
};

export type GatekeeperActivitySeries = {
  registrations: GatekeeperDailyPoint[];
  arrivals: GatekeeperDailyPoint[];
};

function dateOnlyToUtcMs(date: string): number {
  const [year, month, day] = date.split("-").map(Number);
  return Date.UTC(year, month - 1, day);
}

function utcMsToDateOnly(value: number): string {
  const date = new Date(value);
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Fills missing calendar days with zero so charts show gaps in activity rather
 * than joining two non-adjacent dates into one misleading segment.
 */
export function fillDailySeries(
  days: GatekeeperDailyPoint[],
  throughDate?: string,
): GatekeeperDailyPoint[] {
  if (days.length === 0) return [];

  const counts = new Map<string, number>();
  let first = days[0].date;
  let last = days[0].date;

  for (const day of days) {
    counts.set(day.date, (counts.get(day.date) ?? 0) + day.count);
    if (day.date < first) first = day.date;
    if (day.date > last) last = day.date;
  }

  if (throughDate && throughDate > last) last = throughDate;

  const series: GatekeeperDailyPoint[] = [];
  const end = dateOnlyToUtcMs(last);
  for (
    let cursor = dateOnlyToUtcMs(first);
    cursor <= end;
    cursor += 24 * 60 * 60 * 1000
  ) {
    const date = utcMsToDateOnly(cursor);
    series.push({ date, count: counts.get(date) ?? 0 });
  }

  return series;
}

/**
 * Builds continuous daily series for the overview chart. Registrations run
 * through today (so quiet days after the last submission still show), while
 * arrivals keep their own range and can extend into the future.
 */
export function buildActivitySeries(
  registeredByDay: GatekeeperDailyPoint[],
  arrivalsByDay: GatekeeperDailyPoint[],
  today: string,
): GatekeeperActivitySeries {
  return {
    registrations: fillDailySeries(registeredByDay, today),
    arrivals: fillDailySeries(arrivalsByDay),
  };
}

export function sumDailyCounts(days: GatekeeperDailyPoint[]): number {
  return days.reduce((total, day) => total + day.count, 0);
}
