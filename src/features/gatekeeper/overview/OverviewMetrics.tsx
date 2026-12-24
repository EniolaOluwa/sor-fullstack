import { CalendarCheck, ChartNoAxesColumn, Users, UserPlus } from "lucide-react";
import type {
  GatekeeperBibleGroupCount,
  GatekeeperGroupCount,
  GatekeeperStats,
} from "@/server/services/gatekeeper";
import styles from "./OverviewMetrics.module.css";

export const GROUP_COLORS = [
  "var(--color-dclm-800)",
  "var(--color-dclm-600)",
  "var(--color-dclm-500)",
  "var(--color-dclm-400)",
  "var(--color-dclm-300)",
  "var(--color-dclm-200)",
] as const;

type KpiStripProps = {
  stats: GatekeeperStats;
  registeredToday: number;
  newcomersToday: number;
};

export function KpiStrip({
  stats,
  registeredToday,
  newcomersToday,
}: KpiStripProps) {
  const activeGroups = stats.byGroup.filter((group) => group.count > 0).length;
  const femaleLabel =
    stats.total > 0
      ? `Female share: ${stats.femalePercent}% — ${stats.femaleCount} of ${stats.total} registered participants`
      : "Female share: no registrations yet";

  return (
    <section className={styles.kpiGrid} aria-label="Key registration metrics">
      <article className={styles.kpiCard}>
        <div className={styles.kpiHead}>
          <span className={styles.kpiIcon} aria-hidden="true">
            <Users size={16} strokeWidth={2.1} />
          </span>
          <h2 className={styles.kpiLabel}>Total registered</h2>
        </div>
        <p className={styles.kpiValue}>{stats.total}</p>
        <p className={styles.kpiFoot}>
          {stats.total > 0
            ? `${activeGroups} of ${stats.byGroup.length} fellowship groups represented`
            : "No registrations yet"}
        </p>
      </article>

      <article className={styles.kpiCard}>
        <div className={styles.kpiHead}>
          <span className={styles.kpiIcon} aria-hidden="true">
            <UserPlus size={16} strokeWidth={2.1} />
          </span>
          <h2 className={styles.kpiLabel}>Registered today</h2>
        </div>
        <p className={styles.kpiValue}>{registeredToday}</p>
        <p className={styles.kpiFoot}>Submissions since midnight</p>
      </article>

      <article className={styles.kpiCard}>
        <div className={styles.kpiHead}>
          <span className={styles.kpiIcon} aria-hidden="true">
            <CalendarCheck size={16} strokeWidth={2.1} />
          </span>
          <h2 className={styles.kpiLabel}>Arrivals today</h2>
        </div>
        <p className={styles.kpiValue}>{newcomersToday}</p>
        <p className={styles.kpiFoot}>Scheduled to arrive today</p>
      </article>

      <article
        className={`${styles.kpiCard} ${styles.femaleCard}`}
        role="group"
        aria-label={femaleLabel}
      >
        <div className={styles.femaleCopy}>
          <h2 className={styles.kpiLabel}>Female share</h2>
          <p className={styles.femaleFoot}>
            {stats.total > 0
              ? `${stats.femaleCount} of ${stats.total} registered`
              : "No registrations yet"}
          </p>
        </div>
        <div className={styles.gauge} aria-hidden="true">
          <svg viewBox="0 0 64 64">
            <circle
              cx="32"
              cy="32"
              r="24"
              pathLength={100}
              className={styles.gaugeTrack}
            />
            {stats.total > 0 && stats.femalePercent > 0 ? (
              <circle
                cx="32"
                cy="32"
                r="24"
                pathLength={100}
                className={styles.gaugeArc}
                style={{ strokeDasharray: `${stats.femalePercent} 100` }}
              />
            ) : null}
          </svg>
          <span className={styles.gaugeValue}>
            {stats.total > 0 ? `${stats.femalePercent}%` : "—"}
          </span>
        </div>
      </article>
    </section>
  );
}

type FellowshipGroupsCardProps = {
  groups: GatekeeperGroupCount[];
  total: number;
  className?: string;
};

export function FellowshipGroupsCard({
  groups,
  total,
  className,
}: FellowshipGroupsCardProps) {
  return (
    <article
      className={[styles.card, className].filter(Boolean).join(" ")}
      aria-labelledby="fellowship-groups-heading"
    >
      <header className={styles.cardHead}>
        <div>
          <p className={styles.kicker}>Fellowship groups</p>
          <h2 id="fellowship-groups-heading" className={styles.cardTitle}>
            Group distribution
          </h2>
        </div>
        <span className={styles.cardMeta}>{total} total</span>
      </header>

      {total > 0 ? (
        <ul className={styles.groupList}>
          {groups.map((row, index) => (
            <li key={row.group} className={styles.groupRow}>
              <div className={styles.groupTop}>
                <span className={styles.groupLabel}>{row.label}</span>
                <span className={styles.groupValue}>
                  {row.count}
                  <span className={styles.groupPercent}> · {row.percent}%</span>
                </span>
              </div>
              <span className={styles.groupTrack} aria-hidden="true">
                <span
                  className={styles.groupFill}
                  style={{
                    width:
                      row.count > 0
                        ? `${Math.max(row.percent, 2)}%`
                        : "0%",
                    backgroundColor:
                      GROUP_COLORS[index] ?? GROUP_COLORS[0],
                    animationDelay: `${index * 55}ms`,
                  }}
                />
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyDistribution
          title="No group data yet"
          copy="Fellowship group totals will fill in as participants register."
        />
      )}
    </article>
  );
}

type BibleStudyCardProps = {
  groups: GatekeeperBibleGroupCount[];
  total: number;
  className?: string;
};

export function BibleStudyCard({
  groups,
  total,
  className,
}: BibleStudyCardProps) {
  const maxCount = Math.max(1, ...groups.map((group) => group.count));
  const summary = groups
    .map((group) => `${group.label}: ${group.count}`)
    .join(", ");

  return (
    <article
      className={[styles.card, className].filter(Boolean).join(" ")}
      aria-labelledby="bible-study-heading"
    >
      <header className={styles.cardHead}>
        <div>
          <p className={styles.kicker}>Bible study</p>
          <h2 id="bible-study-heading" className={styles.cardTitle}>
            Groups 1–8
          </h2>
        </div>
      </header>

      {total > 0 ? (
        <ul
          className={styles.bibleChart}
          aria-label={`Bible study group distribution. ${summary}.`}
        >
          {groups.map((row, index) => {
            const height =
              row.count > 0
                ? Math.max(8, Math.round((row.count / maxCount) * 100))
                : 0;
            return (
              <li
                key={row.group}
                className={styles.bibleCol}
                aria-label={`${row.label}: ${row.count}`}
              >
                <span className={styles.bibleCount} aria-hidden="true">
                  {row.count}
                </span>
                <span className={styles.bibleBarArea} aria-hidden="true">
                  <span
                    className={styles.bibleBar}
                    style={{
                      height: `${height}%`,
                      animationDelay: `${index * 50}ms`,
                    }}
                  />
                </span>
                <span className={styles.bibleLabel} aria-hidden="true">
                  {row.group}
                </span>
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyDistribution
          title="No group assignments yet"
          copy="Participants are balanced across eight groups as they register."
        />
      )}
    </article>
  );
}

function EmptyDistribution({
  title,
  copy,
}: {
  title: string;
  copy: string;
}) {
  return (
    <div className={styles.empty}>
      <span className={styles.emptyIcon} aria-hidden="true">
        <ChartNoAxesColumn size={18} strokeWidth={2} />
      </span>
      <div>
        <p className={styles.emptyTitle}>{title}</p>
        <p className={styles.emptyCopy}>{copy}</p>
      </div>
    </div>
  );
}
