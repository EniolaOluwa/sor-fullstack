import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowRight, Download, QrCode } from "lucide-react";
import CtaLink from "@/features/church-site/CtaLink";
import EmailPanel from "@/features/gatekeeper/EmailPanel";
import GroupSmsPanel from "@/features/gatekeeper/GroupSmsPanel";
import RefreshControl from "@/features/gatekeeper/RefreshControl";
import ActivityChart from "@/features/gatekeeper/overview/ActivityChart";
import {
  BibleStudyCard,
  FellowshipGroupsCard,
  KpiStrip,
} from "@/features/gatekeeper/overview/OverviewMetrics";
import RecentRegistrations from "@/features/gatekeeper/overview/RecentRegistrations";
import {
  GATEKEEPER_OVERVIEW_POLL_INTERVAL_MS,
  GATEKEEPER_REGISTRATIONS_PATH,
  GATEKEEPER_REGISTER_PATH,
  GATEKEEPER_REGISTER_QR_PATH,
} from "@/lib/gatekeeper/constants";
import { formatDateOnly, lagosDateString } from "@/lib/gatekeeper/dates";
import { buildActivitySeries } from "@/lib/gatekeeper/overview";
import { requireGatekeeperActor } from "@/server/gatekeeper/guards";
import {
  getGatekeeperEmailStats,
  getGatekeeperGroupSmsStats,
  getGatekeeperStats,
  listRecentGatekeeperRegistrations,
} from "@/server/services/gatekeeper";
import { getGatekeeperEmailReadiness } from "@/server/services/gatekeeper-email";
import { getGatekeeperSmsReadiness } from "@/server/services/gatekeeper-sms";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Overview",
};

export const instant = false;

export default async function GatekeeperDashboardPage() {
  await connection();

  const actor = await requireGatekeeperActor();
  const [stats, recent, groupSmsStats, emailStats] = await Promise.all([
    getGatekeeperStats(),
    listRecentGatekeeperRegistrations(5),
    getGatekeeperGroupSmsStats(),
    getGatekeeperEmailStats(),
  ]);
  const smsReadiness = getGatekeeperSmsReadiness();
  const emailReadiness = getGatekeeperEmailReadiness();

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
  const activitySeries = buildActivitySeries(
    stats.registeredByDay,
    stats.arrivalsByDay,
    today,
  );

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerText}>
          <p className={styles.eyebrow}>Overview · {todayLabel}</p>
          <h1 className={styles.title}>Welcome, {firstName}</h1>
        </div>
        <div className={styles.headerActions}>
          <RefreshControl
            pollIntervalMs={GATEKEEPER_OVERVIEW_POLL_INTERVAL_MS}
          />
          {smsReadiness.programUrl ? (
            <a
              href={smsReadiness.programUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.programLink}
              aria-label="Download programme"
            >
              <Download size={16} strokeWidth={2.1} aria-hidden="true" />
              <span className={styles.programLong}>Download programme</span>
              <span className={styles.programShort}>Programme</span>
            </a>
          ) : null}
          <CtaLink
            href={GATEKEEPER_REGISTRATIONS_PATH}
            className={styles.headerCta}
          >
            Registrations
          </CtaLink>
          <a
            href={GATEKEEPER_REGISTER_QR_PATH}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.qrLink}
            aria-label="Open projection QR"
          >
            <QrCode size={16} strokeWidth={2.1} aria-hidden="true" />
            <span className={styles.qrText}>Project QR</span>
          </a>
        </div>
      </header>

      <KpiStrip
        stats={stats}
        registeredToday={registeredToday}
        newcomersToday={newcomersToday}
      />

      <div className={styles.bento}>
        <ActivityChart
          className={styles.activityCard}
          series={activitySeries}
          today={today}
        />

        <FellowshipGroupsCard
          className={styles.fellowshipCard}
          groups={stats.byGroup}
          total={stats.total}
        />

        <BibleStudyCard
          className={styles.bibleCard}
          groups={stats.byBibleStudyGroup}
          total={stats.total}
        />

        <section
          className={styles.notificationsCard}
          aria-labelledby="notifications-heading"
        >
          <header className={styles.notificationsHead}>
            <div>
              <p className={styles.cardKicker}>Outreach</p>
              <h2
                id="notifications-heading"
                className={styles.cardTitle}
              >
                Participant notifications
              </h2>
            </div>
            <p className={styles.notificationsNote}>
              SMS and email send independently
            </p>
          </header>
          <div className={styles.notificationLanes}>
            <GroupSmsPanel
              initialStats={groupSmsStats}
              readiness={{
                ready: smsReadiness.ready,
                kudiConfigured: smsReadiness.kudiConfigured,
                hasProgramUrl: Boolean(smsReadiness.programUrl),
              }}
            />
            <EmailPanel
              initialStats={emailStats}
              readiness={{
                ready: emailReadiness.ready,
                resendConfigured: emailReadiness.resendConfigured,
                hasProgramUrl: Boolean(emailReadiness.programUrl),
              }}
            />
          </div>
        </section>
      </div>

      <section className={styles.recentSection} aria-labelledby="recent-heading">
        <div className={styles.sectionHead}>
          <div>
            <h2 id="recent-heading" className={styles.sectionTitle}>
              Recent registrations
            </h2>
            <p className={styles.sectionHint}>The five newest participants</p>
          </div>
          <Link
            href={GATEKEEPER_REGISTRATIONS_PATH}
            className={styles.textLink}
          >
            View all
            <ArrowRight size={15} strokeWidth={2.2} aria-hidden="true" />
          </Link>
        </div>

        {recent.length === 0 ? (
          <div className={styles.emptyCard}>
            <p className={styles.emptyTitle}>No registrations yet</p>
            <p className={styles.emptyCopy}>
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
          <RecentRegistrations rows={recent} />
        )}
      </section>
    </div>
  );
}
