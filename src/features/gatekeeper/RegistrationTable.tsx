import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import {
  gatekeeperGroupLabels,
  gatekeeperSmsStatusLabels,
  type GatekeeperSmsStatus,
} from "@/lib/gatekeeper/constants";
import { formatDateOnly } from "@/lib/gatekeeper/dates";
import { formatGatekeeperPhone } from "@/lib/gatekeeper/phone";
import { gatekeeperCardUrl } from "@/lib/gatekeeper/urls";
import type { GatekeeperRegistration } from "@/server/services/gatekeeper";
import CopyLinkButton from "./CopyLinkButton";
import GatekeeperBadge from "./GatekeeperBadge";
import styles from "./RegistrationTable.module.css";

type RegistrationTableProps = {
  rows: GatekeeperRegistration[];
};

function smsTone(
  status: GatekeeperSmsStatus,
): "success" | "blue" | "danger" | "neutral" {
  switch (status) {
    case "accepted":
      return "success";
    case "pending":
      return "blue";
    case "failed":
      return "danger";
    default:
      return "neutral";
  }
}

export default function RegistrationTable({ rows }: RegistrationTableProps) {
  return (
    <div className={styles.wrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">Participant</th>
            <th scope="col">Group</th>
            <th scope="col">Arrival</th>
            <th scope="col">Contact</th>
            <th scope="col">Welcome SMS</th>
            <th scope="col">
              <span className={styles.srOnly}>Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td data-label="Participant">
                <div className={styles.participant}>
                  <Link
                    href={`/gatekeeper/registrations/${row.id}`}
                    className={styles.name}
                  >
                    {row.fullName}
                  </Link>
                  <span className={styles.number}>{row.registrationNumber}</span>
                </div>
              </td>
              <td data-label="Group">
                <GatekeeperBadge tone="neutral">
                  {gatekeeperGroupLabels[row.group]}
                </GatekeeperBadge>
              </td>
              <td data-label="Arrival" className={styles.nowrap}>
                {formatDateOnly(row.arrivalDate, {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </td>
              <td data-label="Contact">
                <div className={styles.contact}>
                  <span>{formatGatekeeperPhone(row.phone)}</span>
                  <span className={styles.email}>{row.email}</span>
                </div>
              </td>
              <td data-label="Welcome SMS">
                <GatekeeperBadge tone={smsTone(row.smsStatus)}>
                  {gatekeeperSmsStatusLabels[row.smsStatus]}
                </GatekeeperBadge>
              </td>
              <td data-label="Actions" className={styles.actionsCell}>
                <div className={styles.actions}>
                  <Link
                    href={`/gatekeeper/registrations/${row.id}`}
                    className={styles.viewLink}
                  >
                    View
                    <ArrowUpRight size={14} strokeWidth={2.2} aria-hidden="true" />
                  </Link>
                  <CopyLinkButton
                    url={gatekeeperCardUrl(row.cardToken)}
                    compact
                  />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
