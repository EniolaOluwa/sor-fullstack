import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowRight, ChevronDown, QrCode } from "lucide-react";
import CtaLink from "@/features/church-site/CtaLink";
import RegistrationTable from "@/features/gatekeeper/RegistrationTable";
import {
  GATEKEEPER_REGISTRATIONS_PATH,
  GATEKEEPER_REGISTER_PATH,
  GATEKEEPER_REGISTER_QR_PATH,
  GATEKEEPER_THEME,
} from "@/lib/gatekeeper/constants";
import { formatDateOnly, lagosDateString } from "@/lib/gatekeeper/dates";
import { requireGatekeeperActor } from "@/server/gatekeeper/guards";
import {
  getGatekeeperStats,
  listRecentGatekeeperRegistrations,
  type GatekeeperDailyCount,
} from "@/server/services/gatekeeper";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Overview",
};

export const instant = false;

const GROUP_COLORS = [
  "var(--color-dclm-800)",
  "var(--color-dclm-600)",
  "var(--color-dclm-500)",
  "var(--color-dclm-400)",
  "var(--color-dclm-300)",
  "var(--color-dclm-200)",
] as const;

export default async function GatekeeperDashboardPage() {
  await connection();

  const actor = await requireGatekeeperActor();
  const [stats, recent] = await Promise.all([
    getGatekeeperStats(),
    listRecentGatekeeperRegistrations(5),
  ]);

  const today = lagosDateString();
  const todayLabel = formatDateOnly(today, {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const firstName = actor.name.split(" ")[0] || actor.name;

  const registeredToday =
    stats.registeredByDay.find((day) => day.date === today)?.count ?? 0;
  const newcomersToday =
    stats.arrivalsByDay.find((day) => day.date === today)?.count ?? 0;

  const pieSegments: string[] = [];
  const nonZeroGroups = stats.byGroup
    .map((row, index) => ({
      ...row,
      color: GROUP_COLORS[index] ?? GROUP_COLORS[0],
    }))
    .filter((row) => row.count > 0);
  let cursor = 0;
  nonZeroGroups.forEach((row, index) => {
    if (stats.total <= 0) return;
    const start = cursor;
    const end =
      index === nonZeroGroups.length - 1
        ? 100
        : Math.min(100, start + (row.count / stats.total) * 100);
    cursor = end;
    pieSegments.push(`${row.color} ${start}% ${end}%`);
  });
  const pieGradient =
    stats.total > 0 && pieSegments.length > 0
      ? `conic-gradient(${pieSegments.join(", ")})`
      : "conic-gradient(var(--color-dclm-100) 0% 100%)";
  const pieLabel =
    stats.total > 0
      ? `Group distribution: ${stats.byGroup
          .map((row) => `${row.label} ${row.count} (${row.percent}%)`)
          .join(", ")}`
      : "Group distribution: no registrations yet";

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerText}>
          <p className={styles.eyebrow}>Overview · {todayLabel}</p>
          <h1 className={styles.title}>Welcome, {firstName}</h1>
          <p className={styles.lead}>
            Registration overview for {GATEKEEPER_THEME}.
          </p>
        </div>
        <div className={styles.headerActions}>
          <CtaLink href={GATEKEEPER_REGISTRATIONS_PATH}>
            View registrations
          </CtaLink>
          <a
            href={GATEKEEPER_REGISTER_QR_PATH}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.qrLink}
          >
            <QrCode size={16} strokeWidth={2.1} aria-hidden="true" />
            Project QR
          </a>
        </div>
      </header>

      <section
        className={`${styles.metricsGrid} ${styles.desktopMetrics}`}
        aria-label="Registration overview"
      >
        <article className={styles.panel} aria-labelledby="registered-heading">
          <header className={styles.panelHead}>
            <p className={styles.panelKicker}>Submissions</p>
            <h2 id="registered-heading" className={styles.panelTitle}>
              Registered per day
            </h2>
            <p className={styles.panelHint}>
              Registrations submitted each day in Lagos time.
            </p>
          </header>

          <p className={styles.headline}>
            <span className={styles.headlineValue}>{registeredToday}</span>
            <span className={styles.headlineSuffix}>today</span>
          </p>

          <DailyBars
            days={stats.registeredByDay}
            today={today}
            empty="No registrations yet."
          />
        </article>

        <article
          className={`${styles.panel} ${styles.femalePanel}`}
          aria-labelledby="female-heading"
        >
          <header className={styles.panelHead}>
            <p className={styles.panelKicker}>Participants</p>
            <h2 id="female-heading" className={styles.panelTitle}>
              Percentage female
            </h2>
            <p className={styles.panelHint}>
              Share of all registered participants who are female.
            </p>
          </header>

          <div className={styles.femaleMetric}>
            <p className={styles.femaleValue}>
              {stats.total > 0 ? `${stats.femalePercent}%` : "—"}
            </p>
            <p className={styles.femaleLabel}>female</p>
          </div>

          <div className={styles.femaleTrack} aria-hidden="true">
            <span
              className={styles.femaleFill}
              style={{ width: `${stats.femalePercent}%` }}
            />
          </div>

          <p className={styles.femaleHint}>
            {stats.total > 0
              ? `${stats.femaleCount} of ${stats.total} registered participant${
                  stats.total === 1 ? "" : "s"
                }`
              : "No registrations yet."}
          </p>
        </article>

        <article className={styles.panel} aria-labelledby="newcomers-heading">
          <header className={styles.panelHead}>
            <p className={styles.panelKicker}>Arrivals</p>
            <h2 id="newcomers-heading" className={styles.panelTitle}>
              Newcomers per day
            </h2>
            <p className={styles.panelHint}>
              Participants whose date of arrival is each day.
            </p>
          </header>

          <p className={styles.headline}>
            <span className={styles.headlineValue}>{newcomersToday}</span>
            <span className={styles.headlineSuffix}>today</span>
          </p>

          <DailyBars
            days={stats.arrivalsByDay}
            today={today}
            empty="No arrivals recorded yet."
          />
        </article>
      </section>

      <section className={styles.mobileMetrics} aria-label="Registration overview">
        <div className={styles.mobileKpiGrid}>
          <article className={styles.mobileKpi}>
            <p className={styles.panelKicker}>Submissions</p>
            <h2 className={styles.mobileKpiTitle}>Registered per day</h2>
            <p className={styles.mobileHeadline}>
              <span className={styles.mobileHeadlineValue}>
                {registeredToday}
              </span>
              <span className={styles.mobileHeadlineSuffix}>today</span>
            </p>
          </article>

          <article className={styles.mobileKpi}>
            <p className={styles.panelKicker}>Arrivals</p>
            <h2 className={styles.mobileKpiTitle}>Newcomers per day</h2>
            <p className={styles.mobileHeadline}>
              <span className={styles.mobileHeadlineValue}>
                {newcomersToday}
              </span>
              <span className={styles.mobileHeadlineSuffix}>today</span>
            </p>
          </article>
        </div>

        <article
          className={styles.mobileFemale}
          aria-labelledby="mobile-female-heading"
        >
          <div className={styles.mobileFemaleHead}>
            <div>
              <p className={styles.panelKicker}>Participants</p>
              <h2 id="mobile-female-heading" className={styles.mobileKpiTitle}>
                Percentage female
              </h2>
            </div>
            <p className={styles.mobileFemaleValue}>
              {stats.total > 0 ? `${stats.femalePercent}%` : "—"}
            </p>
          </div>

          <div className={styles.femaleTrack} aria-hidden="true">
            <span
              className={styles.femaleFill}
              style={{ width: `${stats.femalePercent}%` }}
            />
          </div>

          <p className={styles.mobileFemaleHint}>
            {stats.total > 0
              ? `${stats.femaleCount} of ${stats.total} registered participant${
                  stats.total === 1 ? "" : "s"
                }`
              : "No registrations yet."}
          </p>
        </article>

        <details className={styles.breakdown}>
          <summary className={styles.breakdownSummary}>
            <span className={styles.breakdownTitle}>Daily breakdown</span>
            <span className={styles.breakdownHint}>
              Registered &amp; newcomers by day
            </span>
            <ChevronDown
              size={18}
              className={styles.breakdownChevron}
              aria-hidden="true"
            />
          </summary>

          <div className={styles.breakdownBody}>
            <div className={styles.breakdownGroup}>
              <h3 className={styles.breakdownLabel}>Registered per day</h3>
              <DailyBars
                days={stats.registeredByDay}
                today={today}
                empty="No registrations yet."
              />
            </div>
            <div className={styles.breakdownGroup}>
              <h3 className={styles.breakdownLabel}>Newcomers per day</h3>
              <DailyBars
                days={stats.arrivalsByDay}
                today={today}
                empty="No arrivals recorded yet."
              />
            </div>
          </div>
        </details>
      </section>

      <section
        className={`${styles.panel} ${styles.groupPanel}`}
        aria-labelledby="group-heading"
      >
        <header className={styles.panelHead}>
          <p className={styles.panelKicker}>Groups</p>
          <h2 id="group-heading" className={styles.panelTitle}>
            Group distribution
          </h2>
          <p className={styles.panelHint}>
            Share of registered participants in each group.
          </p>
        </header>

        <div className={styles.pieLayout}>
          <div
            className={styles.pie}
            style={{ background: pieGradient }}
            role="img"
            aria-label={pieLabel}
          >
            <span className={styles.pieHole} aria-hidden="true" />
          </div>

          <ul className={styles.legend}>
            {stats.byGroup.map((row, index) => (
              <li key={row.group} className={styles.legendRow}>
                <span
                  className={styles.swatch}
                  style={{
                    backgroundColor: GROUP_COLORS[index] ?? GROUP_COLORS[0],
                  }}
                  aria-hidden="true"
                />
                <span className={styles.legendLabel}>{row.label}</span>
                <span className={styles.legendValue}>
                  {row.count}
                  <span className={styles.legendPercent}>
                    {" "}
                    · {row.percent}%
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="recent-heading">
        <div className={styles.sectionHead}>
          <div>
            <h2 id="recent-heading" className={styles.sectionTitle}>
              Recent registrations
            </h2>
            <p className={styles.panelHint}>
              The five newest participants.
            </p>
          </div>
          <Link href={GATEKEEPER_REGISTRATIONS_PATH} className={styles.textLink}>
            View all
            <ArrowRight size={15} strokeWidth={2.2} aria-hidden="true" />
          </Link>
        </div>

        {recent.length === 0 ? (
          <div className={styles.emptyCard}>
            <p className={styles.emptyTitle}>No registrations yet</p>
            <p className={styles.empty}>
              Share the registration form to start collecting participants.
            </p>
            <a
              href={GATEKEEPER_REGISTER_PATH}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.formCta}
            >
              Open registration form
              <ArrowRight size={16} strokeWidth={2.2} aria-hidden="true" />
            </a>
          </div>
        ) : (
          <RegistrationTable rows={recent} />
        )}
      </section>
    </div>
  );
}

function DailyBars({
  days,
  today,
  empty,
}: {
  days: GatekeeperDailyCount[];
  today: string;
  empty: string;
}) {
  if (days.length === 0) {
    return <p className={styles.empty}>{empty}</p>;
  }

  const max = Math.max(1, ...days.map((day) => day.count));

  return (
    <ul className={styles.dayList}>
      {days.map((day) => {
        const width = Math.round((day.count / max) * 100);
        const isToday = day.date === today;
        return (
          <li
            key={day.date}
            className={`${styles.dayRow} ${isToday ? styles.dayRowToday : ""}`}
          >
            <span className={styles.dayLabel}>
              {isToday
                ? "Today"
                : formatDateOnly(day.date, {
                    weekday: "short",
                    day: "numeric",
                    month: "short",
                  })}
            </span>
            <span className={styles.barTrack} aria-hidden="true">
              <span
                className={styles.dayBar}
                style={{ width: `${width}%` }}
              />
            </span>
            <span className={styles.dayCount}>{day.count}</span>
          </li>
        );
      })}
    </ul>
  );
}
