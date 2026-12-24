import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import styles from "./Forum.module.css";

type ForumPaginationProps = {
  basePath: string;
  page: number;
  pageCount: number;
};

function pageHref(basePath: string, page: number): string {
  return page <= 1 ? basePath : `${basePath}?page=${page}`;
}

export default function ForumPagination({
  basePath,
  page,
  pageCount,
}: ForumPaginationProps) {
  if (pageCount <= 1) return null;

  return (
    <nav className={styles.pagination} aria-label="Pagination">
      {page > 1 ? (
        <Link
          href={pageHref(basePath, page - 1)}
          className={styles.pageButton}
          rel="prev"
        >
          <ChevronLeft size={16} strokeWidth={2.2} aria-hidden="true" />
          Newer
        </Link>
      ) : (
        <span className={styles.pageButtonDisabled}>
          <ChevronLeft size={16} strokeWidth={2.2} aria-hidden="true" />
          Newer
        </span>
      )}

      <span className={styles.pageStatus}>
        Page {page} of {pageCount}
      </span>

      {page < pageCount ? (
        <Link
          href={pageHref(basePath, page + 1)}
          className={styles.pageButton}
          rel="next"
        >
          Older
          <ChevronRight size={16} strokeWidth={2.2} aria-hidden="true" />
        </Link>
      ) : (
        <span className={styles.pageButtonDisabled}>
          Older
          <ChevronRight size={16} strokeWidth={2.2} aria-hidden="true" />
        </span>
      )}
    </nav>
  );
}
