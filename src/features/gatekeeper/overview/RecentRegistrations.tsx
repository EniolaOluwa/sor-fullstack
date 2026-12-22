import Link from "next/link";
import { ArrowUpRight, CalendarDays } from "lucide-react";
import {
  gatekeeperBibleStudyGroupLabel,
  gatekeeperEmailStatusLabels,
  gatekeeperGroupLabels,
  gatekeeperSmsStatusLabels,
  type GatekeeperEmailStatus,
  type GatekeeperSmsStatus,
} from "@/lib/gatekeeper/constants";
import { formatDateOnly } from "@/lib/gatekeeper/dates";
import type { GatekeeperRegistration } from "@/server/services/gatekeeper";
import GatekeeperBadge from "../GatekeeperBadge";
import { deliveryStatusTone } from "../status-tone";
import styles from "./RecentRegistrations.module.css";

type RecentRegistrationsProps = {
  rows: GatekeeperRegistration[];
};

function initialsFor(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  return words
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");
}

function DeliveryBadge({
  channel,
  status,
  labels,
}: {
  channel: "SMS" | "Email";
  status: GatekeeperSmsStatus | GatekeeperEmailStatus | null;
  labels: Record<GatekeeperSmsStatus | GatekeeperEmailStatus, string>;
}) {
  const label = status ? labels[status] : "Not sent";
  return (
    <GatekeeperBadge tone={deliveryStatusTone(status)}>
      <span className={styles.channelPrefix}>{channel}</span>
      {label}
    </GatekeeperBadge>
  );
}

export default function RecentRegistrations({ rows }: RecentRegistrationsProps) {
  return (
    <div className={styles.card}>
      <ul className={styles.list}>
        {rows.map((row) => {
          const detailHref = `/gatekeeper/registrations/${row.id}`;
          return (
            <li key={row.id} className={styles.row}>
              <span className={styles.avatar} aria-hidden="true">
                {initialsFor(row.fullName)}
              </span>

              <div className={styles.person}>
                <Link href={detailHref} className={styles.name}>
                  {row.fullName}
                </Link>
                <span className={styles.number}>
                  {row.registrationNumber}
                </span>
              </div>

              <div className={styles.meta}>
                <GatekeeperBadge tone="neutral">
                  {gatekeeperGroupLabels[row.group]}
                </GatekeeperBadge>
                {row.bibleStudyGroup !== null ? (
                  <span className={styles.bible}>
                    {gatekeeperBibleStudyGroupLabel(row.bibleStudyGroup)}
                  </span>
                ) : null}
                <span className={styles.arrival}>
                  <CalendarDays size={13} strokeWidth={2.1} aria-hidden="true" />
                  <time dateTime={row.arrivalDate}>
                    {formatDateOnly(row.arrivalDate, {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </time>
                </span>
              </div>

              <div className={styles.channels}>
                <DeliveryBadge
                  channel="SMS"
                  status={row.groupSmsStatus}
                  labels={gatekeeperSmsStatusLabels}
                />
                <DeliveryBadge
                  channel="Email"
                  status={row.emailStatus}
                  labels={gatekeeperEmailStatusLabels}
                />
              </div>

              <Link
                href={detailHref}
                className={styles.view}
                aria-label={`Open ${row.fullName}`}
              >
                <ArrowUpRight size={17} strokeWidth={2.2} aria-hidden="true" />
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
