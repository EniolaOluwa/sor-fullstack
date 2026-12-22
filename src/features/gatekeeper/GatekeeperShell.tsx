"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import {
  Download,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  QrCode,
  ScanLine,
  Smartphone,
  Users,
} from "lucide-react";
import {
  gatekeeperActorRoleLabels,
  GATEKEEPER_BASE_PATH,
  GATEKEEPER_PWA_SCOPE,
  GATEKEEPER_REGISTRATIONS_PATH,
  GATEKEEPER_REGISTER_PATH,
  GATEKEEPER_REGISTER_QR_PATH,
  GATEKEEPER_SCAN_PATH,
  GATEKEEPER_SERVICE_WORKER_PATH,
  GATEKEEPER_THEME,
  type GatekeeperActorRole,
} from "@/lib/gatekeeper/constants";
import { gatekeeperLogout } from "./actions/auth";
import GatekeeperBrand from "./GatekeeperBrand";
import styles from "./GatekeeperShell.module.css";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

type GatekeeperShellProps = {
  actor: {
    name: string;
    email: string;
    role: GatekeeperActorRole;
  };
  children: ReactNode;
};

export default function GatekeeperShell({
  actor,
  children,
}: GatekeeperShellProps) {
  const pathname = usePathname() ?? "";
  const searchParams = useSearchParams();
  const queryKey = searchParams.toString();
  const mainRef = useRef<HTMLElement>(null);
  const [installEvent, setInstallEvent] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);

  // The desktop content column is its own scroll container, so Next's window
  // scroll reset does not apply. Return it to the top on route/filter changes.
  useEffect(() => {
    if (mainRef.current) mainRef.current.scrollTop = 0;
  }, [pathname, queryKey]);

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    navigator.serviceWorker
      .register(GATEKEEPER_SERVICE_WORKER_PATH, {
        scope: GATEKEEPER_PWA_SCOPE,
        updateViaCache: "none",
      })
      .catch(() => {
        // Registration is best-effort; the dashboard works without it.
      });
  }, []);

  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setInstallEvent(null);
    };

    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const handleInstall = async () => {
    if (!installEvent) return;
    await installEvent.prompt();
    const choice = await installEvent.userChoice;
    if (choice.outcome === "accepted") setInstalled(true);
    setInstallEvent(null);
  };

  const overviewActive = pathname === GATEKEEPER_BASE_PATH;
  const registrationsActive = pathname.startsWith(GATEKEEPER_REGISTRATIONS_PATH);
  const scanActive = pathname.startsWith(GATEKEEPER_SCAN_PATH);

  const navItems = [
    {
      href: GATEKEEPER_BASE_PATH,
      label: "Overview",
      shortLabel: "Home",
      icon: LayoutDashboard,
      active: overviewActive,
      external: false,
      mobileOnly: false,
    },
    {
      href: GATEKEEPER_REGISTRATIONS_PATH,
      label: "Registrations",
      shortLabel: "People",
      icon: Users,
      active: registrationsActive,
      external: false,
      mobileOnly: false,
    },
    {
      href: GATEKEEPER_SCAN_PATH,
      label: "Scan ID",
      shortLabel: "Scan",
      icon: ScanLine,
      active: scanActive,
      external: false,
      mobileOnly: true,
    },
    {
      href: GATEKEEPER_REGISTER_PATH,
      label: "Registration form",
      shortLabel: "Form",
      icon: ExternalLink,
      active: false,
      external: true,
      mobileOnly: false,
    },
  ];

  const navClass = (active: boolean) =>
    [styles.navLink, active ? styles.navLinkActive : ""]
      .filter(Boolean)
      .join(" ");

  const renderNavLink = (
    item: (typeof navItems)[number],
    short = false,
  ) => {
    const Icon = item.icon;
    const className = navClass(item.active);
    const content = (
      <>
        <Icon size={17} strokeWidth={2.1} aria-hidden="true" />
        <span>{short ? item.shortLabel : item.label}</span>
      </>
    );

    if (item.external) {
      return (
        <a
          key={item.href}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          className={className}
        >
          {content}
        </a>
      );
    }

    return (
      <Link
        key={item.href}
        href={item.href}
        className={className}
        aria-current={item.active ? "page" : undefined}
      >
        {content}
      </Link>
    );
  };

  const renderInstallButton = () =>
    !installed && installEvent ? (
      <button
        type="button"
        className={styles.installButton}
        onClick={handleInstall}
        aria-label="Install Gatekeeper app"
      >
        <Smartphone size={15} strokeWidth={2.1} aria-hidden="true" />
        <span className={styles.actionLabel}>Install app</span>
        <Download size={13} strokeWidth={2.3} aria-hidden="true" />
      </button>
    ) : null;

  const renderSignOut = () => (
    <form action={gatekeeperLogout}>
      <button
        type="submit"
        className={styles.signOutButton}
        aria-label="Sign out of Gatekeeper"
      >
        <LogOut size={15} strokeWidth={2.1} aria-hidden="true" />
        <span className={styles.actionLabel}>Sign out</span>
      </button>
    </form>
  );

  return (
    <div className={styles.shell} data-gatekeeper-shell="true">
      <aside className={styles.sidebar}>
        <div className={styles.sidebarTop}>
          <Link
            href={GATEKEEPER_BASE_PATH}
            className={styles.sidebarBrand}
            aria-label="Gatekeeper overview"
          >
            <GatekeeperBrand tone="light" showTheme={false} />
          </Link>
          <p className={styles.sidebarTheme}>{GATEKEEPER_THEME}</p>
        </div>

        <nav className={styles.nav} aria-label="Gatekeeper">
          {navItems
            .filter((item) => !item.mobileOnly)
            .map((item) => renderNavLink(item))}
          <a
            href={GATEKEEPER_REGISTER_QR_PATH}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.navLink}
          >
            <QrCode size={17} strokeWidth={2.1} aria-hidden="true" />
            <span>Project QR</span>
          </a>
        </nav>

        <div className={styles.sidebarFooter}>
          <div className={styles.user}>
            <p className={styles.userName}>{actor.name}</p>
            <p className={styles.userRole}>
              {gatekeeperActorRoleLabels[actor.role]}
            </p>
            <p className={styles.userEmail}>{actor.email}</p>
          </div>

          <div className={styles.footerActions}>
            {renderInstallButton()}
            {renderSignOut()}
          </div>
        </div>
      </aside>

      <header className={styles.mobileHeader}>
        <div className={styles.mobileHeaderInner}>
          <Link
            href={GATEKEEPER_BASE_PATH}
            className={styles.mobileBrand}
            aria-label="Gatekeeper overview"
          >
            <GatekeeperBrand showTheme={false} />
          </Link>
          <div className={styles.mobileActions}>
            {renderInstallButton()}
            {renderSignOut()}
          </div>
        </div>
      </header>

      <nav className={styles.mobileNav} aria-label="Gatekeeper">
        {navItems.map((item) => renderNavLink(item, true))}
      </nav>

      <main ref={mainRef} className={styles.main}>
        <div className={styles.content}>{children}</div>
      </main>
    </div>
  );
}
