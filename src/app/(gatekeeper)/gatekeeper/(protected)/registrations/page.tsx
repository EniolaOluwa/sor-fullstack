import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Download, ExternalLink, Search, X } from "lucide-react";
import Pagination from "@/features/gatekeeper/Pagination";
import RefreshControl from "@/features/gatekeeper/RefreshControl";
import RegistrationTable from "@/features/gatekeeper/RegistrationTable";
import {
  gatekeeperEmailStatusLabels,
  gatekeeperEmailStatusValues,
  gatekeeperGroupOptions,
  gatekeeperSexOptions,
  gatekeeperSmsStatusLabels,
  gatekeeperSmsStatusValues,
  GATEKEEPER_EXPORT_PATH,
  GATEKEEPER_PAGE_SIZE,
  GATEKEEPER_REGISTRATIONS_PATH,
  GATEKEEPER_REGISTER_PATH,
} from "@/lib/gatekeeper/constants";
import { lagosDateString } from "@/lib/gatekeeper/dates";
import {
  gatekeeperFilterQuery,
  hasActiveGatekeeperFilters,
  parseGatekeeperFilters,
} from "@/lib/gatekeeper/filters";
import {
  actorCanDeleteOrExport,
  requireGatekeeperActor,
} from "@/server/gatekeeper/guards";
import { listGatekeeperRegistrations } from "@/server/services/gatekeeper";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Registrations",
};

export const instant = false;

type RegistrationsSearchParams = Record<
  string,
  string | string[] | undefined
>;

export default async function GatekeeperRegistrationsPage({
  searchParams,
}: {
  searchParams: Promise<RegistrationsSearchParams>;
}) {
  await connection();

  const actor = await requireGatekeeperActor();
  const params = await searchParams;
  const filters = parseGatekeeperFilters(params);
  const result = await listGatekeeperRegistrations(filters);

  const canExport = actorCanDeleteOrExport(actor);
  const hasFilters = hasActiveGatekeeperFilters(filters);
  const exportHref = `${GATEKEEPER_EXPORT_PATH}${gatekeeperFilterQuery(filters, {
    page: 1,
  })}`;

  const firstRow =
    result.total === 0 ? 0 : (result.page - 1) * GATEKEEPER_PAGE_SIZE + 1;
  const lastRow = Math.min(
    result.total,
    (result.page - 1) * GATEKEEPER_PAGE_SIZE + result.rows.length,
  );

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerText}>
          <p className={styles.eyebrow}>Participants</p>
          <h1 className={styles.title}>Registrations</h1>
          <p className={styles.lead}>
            {result.total.toLocaleString("en-GB")} registration
            {result.total === 1 ? "" : "s"}
            {hasFilters ? " matching your filters" : " collected so far"}.
          </p>
        </div>

        <div className={styles.headerActions}>
          <RefreshControl />
          <a
            href={GATEKEEPER_REGISTER_PATH}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.secondaryLink}
          >
            Registration form
            <ExternalLink size={15} strokeWidth={2.1} aria-hidden="true" />
          </a>
          {canExport ? (
            <a href={exportHref} className={styles.primaryLink} download>
              <Download size={16} strokeWidth={2.1} aria-hidden="true" />
              Export CSV
            </a>
          ) : null}
        </div>
      </header>

      <form
        className={styles.filters}
        method="get"
        action={GATEKEEPER_REGISTRATIONS_PATH}
        role="search"
        aria-label="Filter registrations"
      >
        <div className={`${styles.filterField} ${styles.searchField}`}>
          <label htmlFor="gk-filter-q" className={styles.filterLabel}>
            Search
          </label>
          <div className={styles.searchWrap}>
            <Search size={16} strokeWidth={2} aria-hidden="true" />
            <input
              id="gk-filter-q"
              name="q"
              type="search"
              className={styles.filterInput}
              defaultValue={filters.q}
              placeholder="Name, number, phone, email or campus"
            />
          </div>
        </div>

        <div className={styles.filterField}>
          <label htmlFor="gk-filter-group" className={styles.filterLabel}>
            Group
          </label>
          <select
            id="gk-filter-group"
            name="group"
            className={styles.filterInput}
            defaultValue={filters.group}
          >
            <option value="">All groups</option>
            {gatekeeperGroupOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.filterField}>
          <label htmlFor="gk-filter-sex" className={styles.filterLabel}>
            Sex
          </label>
          <select
            id="gk-filter-sex"
            name="sex"
            className={styles.filterInput}
            defaultValue={filters.sex}
          >
            <option value="">All</option>
            {gatekeeperSexOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.filterField}>
          <label htmlFor="gk-filter-date" className={styles.filterLabel}>
            Arrival date
          </label>
          <input
            id="gk-filter-date"
            name="arrivalDate"
            type="date"
            max={lagosDateString()}
            className={styles.filterInput}
            defaultValue={filters.arrivalDate}
          />
        </div>

        <div className={styles.filterField}>
          <label htmlFor="gk-filter-sms" className={styles.filterLabel}>
            SMS
          </label>
          <select
            id="gk-filter-sms"
            name="smsStatus"
            className={styles.filterInput}
            defaultValue={filters.smsStatus}
          >
            <option value="">Any status</option>
            {gatekeeperSmsStatusValues.map((status) => (
              <option key={status} value={status}>
                {gatekeeperSmsStatusLabels[status]}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.filterField}>
          <label htmlFor="gk-filter-email" className={styles.filterLabel}>
            Email
          </label>
          <select
            id="gk-filter-email"
            name="emailStatus"
            className={styles.filterInput}
            defaultValue={filters.emailStatus}
          >
            <option value="">Any status</option>
            {gatekeeperEmailStatusValues.map((status) => (
              <option key={status} value={status}>
                {gatekeeperEmailStatusLabels[status]}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.filterActions}>
          <button type="submit" className={styles.applyButton}>
            Apply filters
          </button>
          {hasFilters ? (
            <Link href={GATEKEEPER_REGISTRATIONS_PATH} className={styles.clearLink}>
              <X size={14} strokeWidth={2.2} aria-hidden="true" />
              Clear
            </Link>
          ) : null}
        </div>
      </form>

      {result.total > 0 ? (
        <p className={styles.range} aria-live="polite">
          Showing {firstRow}–{lastRow} of {result.total.toLocaleString("en-GB")}
        </p>
      ) : null}

      {result.rows.length === 0 ? (
        <div className={styles.empty}>
          <p className={styles.emptyTitle}>
            {hasFilters ? "No registrations match those filters" : "No registrations yet"}
          </p>
          <p className={styles.emptyText}>
            {hasFilters
              ? "Try a different search term or clear the filters."
              : "Share the registration form to start collecting participants."}
          </p>
          {hasFilters ? (
            <Link href={GATEKEEPER_REGISTRATIONS_PATH} className={styles.primaryLink}>
              Clear filters
            </Link>
          ) : (
            <a
              href={GATEKEEPER_REGISTER_PATH}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.primaryLink}
            >
              Open registration form
              <ExternalLink size={15} strokeWidth={2.1} aria-hidden="true" />
            </a>
          )}
        </div>
      ) : (
        <>
          <RegistrationTable rows={result.rows} />
          <Pagination
            filters={filters}
            page={result.page}
            pageCount={result.pageCount}
          />
        </>
      )}
    </div>
  );
}
