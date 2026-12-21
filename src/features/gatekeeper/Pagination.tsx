import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { GATEKEEPER_REGISTRATIONS_PATH } from "@/lib/gatekeeper/constants";
import {
  gatekeeperFilterQuery,
  type GatekeeperListFilters,
} from "@/lib/gatekeeper/filters";
import styles from "./Pagination.module.css";

type PaginationProps = {
  filters: GatekeeperListFilters;
  page: number;
  pageCount: number;
};

export default function Pagination({
  filters,
  page,
  pageCount,
}: PaginationProps) {
  if (pageCount <= 1) return null;

  const hrefFor = (target: number) =>
    `${GATEKEEPER_REGISTRATIONS_PATH}${gatekeeperFilterQuery(filters, {
      page: target,
    })}`;

  const pages: number[] = [];
  const start = Math.max(1, Math.min(page - 1, pageCount - 2));
  const end = Math.min(pageCount, start + 2);
  for (let index = start; index <= end; index += 1) pages.push(index);

  return (
    <nav className={styles.nav} aria-label="Registration pages">
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} className={styles.arrow}>
          <ChevronLeft size={16} aria-hidden="true" />
          Previous
        </Link>
      ) : (
        <span className={`${styles.arrow} ${styles.disabled}`} aria-disabled="true">
          <ChevronLeft size={16} aria-hidden="true" />
          Previous
        </span>
      )}

      <div className={styles.pages}>
        {start > 1 ? <span className={styles.ellipsis}>…</span> : null}
        {pages.map((target) => (
          <Link
            key={target}
            href={hrefFor(target)}
            className={`${styles.page} ${target === page ? styles.current : ""}`}
            aria-current={target === page ? "page" : undefined}
          >
            {target}
          </Link>
        ))}
        {end < pageCount ? <span className={styles.ellipsis}>…</span> : null}
      </div>

      {page < pageCount ? (
        <Link href={hrefFor(page + 1)} className={styles.arrow}>
          Next
          <ChevronRight size={16} aria-hidden="true" />
        </Link>
      ) : (
        <span className={`${styles.arrow} ${styles.disabled}`} aria-disabled="true">
          Next
          <ChevronRight size={16} aria-hidden="true" />
        </span>
      )}
    </nav>
  );
}
