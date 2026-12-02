import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import RangePicker from "@/features/testimony/RangePicker";
import admin from "@/features/testimony/admin.module.css";
import { parseDateRange, rangeSearchParams } from "@/lib/admin-range";
import { formatDateTimeShort } from "@/lib/format";
import {
  getTestimonyAnalytics,
  type PlaceBreakdown,
  type ProgramBreakdown,
  type TestimonyAnalytics,
} from "@/server/services/testimony-analytics";
import { listTestimonies } from "@/server/services/testimonies";
import { listTestimonyProgramsFresh } from "@/server/services/testimony-programs";

export const metadata: Metadata = {
  title: "Dashboard — Testimony Admin",
};

type DashboardSearchParams = Promise<{
  range?: string | string[];
  from?: string | string[];
  to?: string | string[];
}>;

export default async function TestimonyAdminDashboardPage({
  searchParams,
}: {
  searchParams: DashboardSearchParams;
}) {
  await connection();

  const params = await searchParams;
  const range = parseDateRange(params);

  const [stats, programs, recent] = await Promise.all([
    getTestimonyAnalytics(range),
    listTestimonyProgramsFresh(),
    listTestimonies({ from: range.from, to: range.to, limit: 5 }),
  ]);

  const activePrograms = programs.filter((program) => program.isActive);
  const listHref = `/testimony/admin/testimonies?${rangeSearchParams(range).toString()}`;

  return (
    <div className={admin.page}>
      <header className={admin.header}>
        <div>
          <h1 className={admin.title}>Dashboard</h1>
          <p className={admin.subtitle}>
            {range.label} · {stats.submissions} testimonies received
          </p>
        </div>
        <RangePicker basePath="/testimony/admin" range={range} />
      </header>

      {activePrograms.length === 0 && (
        <p className={admin.empty}>
          Submissions are paused — add and activate a program in{" "}
          <Link href="/testimony/admin/programs" className={admin.linkButton}>
            Programs
          </Link>
          .
        </p>
      )}

      <div className={admin.grid}>
        <Stat
          label="Unique visitors"
          value={stats.visitors}
          meta="In the selected range"
        />
        <Stat
          label="Page views"
          value={stats.pageViews}
          meta="In the selected range"
        />
        <Stat
          label="Testimonies"
          value={stats.submissions}
          meta="In the selected range"
        />
        <Stat
          label="Avg. visitors / day"
          value={stats.avgVisitorsPerDay}
          meta="Daily average"
        />
      </div>

      <TestimonyChart stats={stats} />

      <div className={admin.grid}>
        <PlaceCard title="Countries" rows={stats.byCountry} />
        <PlaceCard title="Cities" rows={stats.byCity} />
        <ProgramCard rows={stats.byProgram} />
      </div>

      <RecentCard rows={recent} listHref={listHref} />
    </div>
  );
}

function Stat({
  label,
  value,
  meta,
}: {
  label: string;
  value: number;
  meta: string;
}) {
  return (
    <div className={admin.card}>
      <p className={admin.cardLabel}>{label}</p>
      <p className={admin.statValue}>{value}</p>
      <p className={admin.meta}>{meta}</p>
    </div>
  );
}

function TestimonyChart({ stats }: { stats: TestimonyAnalytics }) {
  const points = stats.daily;
  const max = Math.max(
    1,
    ...points.map((point) => Math.max(point.visitors, point.submissions)),
  );
  const labelEvery = Math.max(1, Math.ceil(points.length / 10));

  return (
    <section className={`${admin.card} ${admin.chartCard}`}>
      <p className={admin.cardLabel}>
        {stats.bucket === "week"
          ? "Unique visits per week"
          : "Unique visits per day"}
      </p>
      <div
        className={admin.chart}
        role="img"
        aria-label="Unique visits and testimonies over the selected range"
      >
        {points.map((point, index) => (
          <div key={point.key} className={admin.chartCol}>
            <div className={admin.chartBars}>
              <span
                className={admin.barVisits}
                style={{
                  height: `${Math.max(
                    point.visitors === 0 ? 0 : 8,
                    (point.visitors / max) * 100,
                  )}%`,
                }}
                title={`${point.visitors} unique visitors`}
              />
              <span
                className={admin.barSubmissions}
                style={{
                  height: `${Math.max(
                    point.submissions === 0 ? 0 : 8,
                    (point.submissions / max) * 100,
                  )}%`,
                }}
                title={`${point.submissions} testimonies`}
              />
            </div>
            <span className={admin.chartLabel}>
              {index % labelEvery === 0 ? point.label : ""}
            </span>
          </div>
        ))}
      </div>
      <div className={admin.legend}>
        <span className={admin.legendItem}>
          <span className={admin.legendVisits} aria-hidden="true" />
          Unique visitors
        </span>
        <span className={admin.legendItem}>
          <span className={admin.legendSubmissions} aria-hidden="true" />
          Testimonies
        </span>
      </div>
    </section>
  );
}

function PlaceCard({ title, rows }: { title: string; rows: PlaceBreakdown[] }) {
  return (
    <section className={admin.card}>
      <p className={admin.cardLabel}>{title}</p>
      {rows.length === 0 ? (
        <p className={admin.meta}>No location data yet.</p>
      ) : (
        <ul className={admin.breakdown}>
          {rows.map((row) => (
            <li key={row.label} className={admin.breakdownRow}>
              <span className={admin.breakdownLabel}>{row.label}</span>
              <span className={admin.breakdownCount}>
                {row.visitors}
                <span className={admin.breakdownSub}> uniq</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function ProgramCard({ rows }: { rows: ProgramBreakdown[] }) {
  return (
    <section className={admin.card}>
      <p className={admin.cardLabel}>By program</p>
      {rows.length === 0 ? (
        <p className={admin.meta}>No testimonies in this range.</p>
      ) : (
        <ul className={admin.breakdown}>
          {rows.map((row) => (
            <li key={row.label} className={admin.breakdownRow}>
              <span className={admin.breakdownLabel}>{row.label}</span>
              <span className={admin.breakdownCount}>{row.submissions}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function RecentCard({
  rows,
  listHref,
}: {
  rows: Array<{
    id: string;
    kind: "text" | "video";
    authorName: string | null;
    programName: string | null;
    createdAt: Date;
  }>;
  listHref: string;
}) {
  return (
    <section className={admin.card}>
      <p className={admin.cardLabel}>Latest testimonies</p>

      {rows.length === 0 ? (
        <p className={admin.meta}>Nothing yet in this range.</p>
      ) : (
        <ul className={admin.breakdown}>
          {rows.map((row) => (
            <li key={row.id} className={admin.breakdownRow}>
              <span className={admin.breakdownLabel}>
                {row.authorName ?? "Anonymous"}
                <span className={admin.breakdownSub}>
                  {" "}
                  · {row.kind === "video" ? "video" : "written"}
                  {row.programName ? ` · ${row.programName}` : ""}
                </span>
              </span>
              <span className={admin.breakdownSub}>
                {formatDateTimeShort(row.createdAt)}
              </span>
            </li>
          ))}
        </ul>
      )}

      <Link href={listHref} className={admin.linkButton}>
        All testimonies →
      </Link>
    </section>
  );
}