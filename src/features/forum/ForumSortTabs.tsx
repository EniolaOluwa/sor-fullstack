import Link from "next/link";
import type { ForumFeedSort } from "@/server/services/forum";
import styles from "./Forum.module.css";

type ForumSortTabsProps = {
  basePath: string;
  sort: ForumFeedSort;
};

function sortHref(basePath: string, sort: ForumFeedSort): string {
  return sort === "active" ? basePath : `${basePath}?sort=latest`;
}

export default function ForumSortTabs({ basePath, sort }: ForumSortTabsProps) {
  const tabs: { value: ForumFeedSort; label: string }[] = [
    { value: "active", label: "Active" },
    { value: "latest", label: "Latest" },
  ];

  return (
    <nav className={styles.sortTabs} aria-label="Sort conversations">
      {tabs.map((tab) => {
        const active = sort === tab.value;
        return (
          <Link
            key={tab.value}
            href={sortHref(basePath, tab.value)}
            className={`${styles.sortTab} ${active ? styles.sortTabActive : ""}`}
            aria-current={active ? "page" : undefined}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
