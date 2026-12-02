"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  LayoutDashboard,
  MessageSquareText,
} from "lucide-react";
import styles from "./admin.module.css";

const ITEMS = [
  {
    href: "/testimony/admin",
    label: "Dashboard",
    icon: LayoutDashboard,
    active: (pathname: string) => pathname === "/testimony/admin",
  },
  {
    href: "/testimony/admin/testimonies",
    label: "Testimonies",
    icon: MessageSquareText,
    active: (pathname: string) =>
      pathname.startsWith("/testimony/admin/testimonies"),
  },
  {
    href: "/testimony/admin/programs",
    label: "Programs",
    icon: CalendarDays,
    active: (pathname: string) =>
      pathname.startsWith("/testimony/admin/programs"),
  },
];

/** Sidebar navigation with pathname-based active states. */
export default function AdminNav() {
  const pathname = usePathname();

  return (
    <nav className={styles.nav} aria-label="Testimony admin">
      {ITEMS.map(({ href, label, icon: Icon, active }) => (
        <Link
          key={href}
          href={href}
          className={`${styles.navLink}${
            active(pathname) ? ` ${styles.navLinkActive}` : ""
          }`}
        >
          <Icon size={16} aria-hidden="true" />
          {label}
        </Link>
      ))}
    </nav>
  );
}