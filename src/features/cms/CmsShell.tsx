"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import {
  ExternalLink,
  FileText,
  Flag,
  Images,
  LayoutDashboard,
  LogOut,
  Mail,
  MessageSquare,
  Tags,
  UserCircle,
  Users,
} from "lucide-react";
import { WEBSITE_DOCS, WEBSITE_DOC_KEYS } from "@/lib/website/registry";
import { SITE_LOGO_PATH } from "@/lib/website/nav";
import { cmsLogout } from "./actions/auth";
import styles from "./CmsShell.module.css";

type CmsShellProps = {
  basePath: string;
  user: { name: string; email: string; role: "owner" | "editor" };
  children: ReactNode;
};

export default function CmsShell({ basePath, user, children }: CmsShellProps) {
  const pathname = usePathname() ?? "";
  const relativePath =
    pathname === basePath
      ? "/"
      : pathname.startsWith(`${basePath}/`)
        ? pathname.slice(basePath.length)
        : pathname;

  const isExact = (suffix: string) =>
    relativePath === suffix || relativePath === `${suffix}/`;
  const isSection = (suffix: string) =>
    relativePath === suffix || relativePath.startsWith(`${suffix}/`);

  const navLinkClass = (active: boolean) =>
    [styles.navLink, active ? styles.navLinkActive : ""]
      .filter(Boolean)
      .join(" ");

  const forumThreadsActive =
    isExact("/forum") ||
    (isSection("/forum") &&
      !isSection("/forum/reports") &&
      !isSection("/forum/topics"));
  const forumLinks = [
    {
      href: `${basePath}/forum`,
      label: "Threads",
      icon: MessageSquare,
      active: forumThreadsActive,
    },
    {
      href: `${basePath}/forum/reports`,
      label: "Reports",
      icon: Flag,
      active: isSection("/forum/reports"),
    },
    {
      href: `${basePath}/forum/topics`,
      label: "Topics",
      icon: Tags,
      active: isSection("/forum/topics"),
    },
  ];

  const manageLinks = [
    { href: `${basePath}/media`, label: "Media library", icon: Images },
    ...(user.role === "owner"
      ? [
          { href: `${basePath}/team`, label: "Team", icon: Users },
          { href: `${basePath}/subscribers`, label: "Subscribers", icon: Mail },
        ]
      : []),
    { href: `${basePath}/account`, label: "Account", icon: UserCircle },
  ];

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <Link href={basePath} className={styles.brand}>
          <span className={styles.brandMark}>
            <Image
              src={SITE_LOGO_PATH}
              alt=""
              width={44}
              height={44}
              className={styles.brandLogo}
            />
          </span>
          <span className={styles.brandText}>
            <span className={styles.brandKicker}>DLCF Lugbe</span>
            <span className={styles.brandName}>Content studio</span>
          </span>
        </Link>

        <nav className={styles.nav} aria-label="Website CMS">
          <div className={styles.navGroup}>
            <p className={styles.navGroupLabel}>Overview</p>
            <ul className={styles.navList}>
              <li>
                <Link
                  href={basePath}
                  className={navLinkClass(isExact("/"))}
                  aria-current={isExact("/") ? "page" : undefined}
                >
                  <LayoutDashboard size={16} strokeWidth={2} aria-hidden="true" />
                  Dashboard
                </Link>
              </li>
            </ul>
          </div>

          <div className={styles.navGroup}>
            <p className={styles.navGroupLabel}>Content</p>
            <ul className={styles.navList}>
              {WEBSITE_DOC_KEYS.map((key) => {
                const doc = WEBSITE_DOCS[key];
                const suffix = `/content/${key}`;
                const active = isSection(suffix);
                return (
                  <li key={key}>
                    <Link
                      href={`${basePath}${suffix}`}
                      className={navLinkClass(active)}
                      aria-current={active ? "page" : undefined}
                    >
                      <FileText size={16} strokeWidth={2} aria-hidden="true" />
                      {doc.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className={styles.navGroup}>
            <p className={styles.navGroupLabel}>Community</p>
            <ul className={styles.navList}>
              {forumLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={navLinkClass(item.active)}
                      aria-current={item.active ? "page" : undefined}
                    >
                      <Icon size={16} strokeWidth={2} aria-hidden="true" />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className={styles.navGroup}>
            <p className={styles.navGroupLabel}>Manage</p>
            <ul className={styles.navList}>
              {manageLinks.map((item) => {
                const suffix = item.href.slice(basePath.length);
                const active = isSection(suffix);
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={navLinkClass(active)}
                      aria-current={active ? "page" : undefined}
                    >
                      <Icon size={16} strokeWidth={2} aria-hidden="true" />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </nav>

        <div className={styles.footer}>
          <div className={styles.user}>
            <p className={styles.userName}>{user.name}</p>
            <p className={styles.userMeta}>
              {user.role === "owner" ? "Owner" : "Editor"} · {user.email}
            </p>
          </div>

          <div className={styles.footerActions}>
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.footerLink}
            >
              View website
              <ExternalLink size={14} strokeWidth={2} aria-hidden="true" />
            </a>
            <form action={cmsLogout}>
              <button type="submit" className={styles.signOut}>
                <LogOut size={15} strokeWidth={2} aria-hidden="true" />
                Sign out
              </button>
            </form>
          </div>
        </div>
      </aside>

      <main className={styles.main}>{children}</main>
    </div>
  );
}
