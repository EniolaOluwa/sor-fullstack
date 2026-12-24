"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ChevronDown, Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  SITE_HEADER_CTA,
  SITE_LOGO_PATH,
  SITE_NAV,
  type NavLinkItem,
} from "@/lib/website/nav";
import styles from "./SiteHeader.module.css";

const nav = SITE_NAV;
const headerCta = SITE_HEADER_CTA;

type SiteHeaderProps = {
  brand: {
    wordmarkLead: string;
    wordmarkTail: string;
    eyebrow: string;
  };
};

function isExternal(href: string): boolean {
  return /^https?:\/\//.test(href);
}

function matchesRoute(pathname: string, href: string): boolean {
  if (isExternal(href)) return false;
  const [base] = href.split(/[?#]/);
  if (!base || base === "/") return false;
  return pathname === base || pathname.startsWith(`${base}/`);
}

function isGroupActive(pathname: string, links: NavLinkItem[]): boolean {
  return links.some((link) => matchesRoute(pathname, link.href));
}

export default function SiteHeader({ brand }: SiteHeaderProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!openGroup && !mobileOpen) return;

    const onPointerDown = (event: PointerEvent) => {
      if (
        headerRef.current &&
        !headerRef.current.contains(event.target as Node)
      ) {
        setOpenGroup(null);
        setMobileOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenGroup(null);
        setMobileOpen(false);
      }
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [openGroup, mobileOpen]);

  useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [mobileOpen]);

  useEffect(() => {
    const query = window.matchMedia("(min-width: 1080px)");
    const onChange = () => {
      if (query.matches) setMobileOpen(false);
    };
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  const closeAll = () => {
    setOpenGroup(null);
    setMobileOpen(false);
  };

  const ctaActive = matchesRoute(pathname, headerCta.href);

  const classes = [
    styles.header,
    scrolled ? styles.scrolled : "",
    mobileOpen ? styles.menuOpen : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <header ref={headerRef} className={classes}>
      <div className={styles.inner}>
        <Link href="/" className={styles.brand} onClick={closeAll}>
          <span className={styles.brandMark}>
            <Image
              src={SITE_LOGO_PATH}
              alt=""
              width={48}
              height={48}
              priority
              className={styles.brandLogo}
            />
          </span>
          <span className={styles.brandWord}>
            <span className={styles.brandLead}>{brand.wordmarkLead}</span>
            <span className={styles.brandTail}>{brand.wordmarkTail}</span>
          </span>
        </Link>

        <nav className={styles.desktopNav} aria-label="Primary">
          {nav.map((item) => {
            if (item.kind === "link") {
              const active = matchesRoute(pathname, item.href);
              const linkClass = [styles.navLink, active ? styles.navLinkActive : ""]
                .filter(Boolean)
                .join(" ");

              if (isExternal(item.href)) {
                return (
                  <a
                    key={item.label}
                    href={item.href}
                    className={linkClass}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={closeAll}
                  >
                    {item.label}
                  </a>
                );
              }

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={linkClass}
                  aria-current={active ? "page" : undefined}
                  onClick={closeAll}
                >
                  {item.label}
                </Link>
              );
            }

            const expanded = openGroup === item.label;
            const active = isGroupActive(pathname, item.links);
            const panelId = `nav-panel-${item.label
              .toLowerCase()
              .replace(/[^a-z]+/g, "-")
              .replace(/^-+|-+$/g, "")}`;

            return (
              <div
                key={item.label}
                className={styles.navGroup}
                onBlur={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget)) {
                    setOpenGroup((current) =>
                      current === item.label ? null : current,
                    );
                  }
                }}
              >
                <button
                  type="button"
                  className={[styles.navButton, active ? styles.navButtonActive : ""]
                    .filter(Boolean)
                    .join(" ")}
                  aria-expanded={expanded}
                  aria-controls={expanded ? panelId : undefined}
                  onClick={() =>
                    setOpenGroup(expanded ? null : item.label)
                  }
                >
                  {item.label}
                  <ChevronDown
                    size={14}
                    strokeWidth={2.4}
                    aria-hidden="true"
                    className={styles.chevron}
                  />
                </button>

                {expanded ? (
                  <div id={panelId} className={styles.dropdown}>
                    {item.links.map((link) => {
                      const linkActive = matchesRoute(pathname, link.href);
                      const linkClass = [
                        styles.dropdownLink,
                        linkActive ? styles.dropdownLinkActive : "",
                      ]
                        .filter(Boolean)
                        .join(" ");

                      return (
                        <Link
                          key={`${item.label}-${link.label}`}
                          href={link.href}
                          className={linkClass}
                          aria-current={linkActive ? "page" : undefined}
                          onClick={closeAll}
                        >
                          <span className={styles.dropdownLabel}>
                            {link.label}
                          </span>
                          {link.description ? (
                            <span className={styles.dropdownCopy}>
                              {link.description}
                            </span>
                          ) : null}
                        </Link>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            );
          })}

          <Link
            href={headerCta.href}
            className={styles.headerCta}
            aria-current={ctaActive ? "page" : undefined}
            onClick={closeAll}
          >
            {headerCta.label}
          </Link>
        </nav>

        <div className={styles.mobileControls}>
          <Link
            href={headerCta.href}
            className={styles.mobileCta}
            aria-current={ctaActive ? "page" : undefined}
            onClick={closeAll}
          >
            {headerCta.label}
          </Link>
          <button
            type="button"
            className={styles.menuButton}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            onClick={() => {
              setOpenGroup(null);
              setMobileOpen((open) => !open);
            }}
          >
            {mobileOpen ? (
              <X size={22} aria-hidden="true" />
            ) : (
              <Menu size={22} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div id="mobile-menu" className={styles.mobilePanel}>
          <nav className={styles.mobileNav} aria-label="Mobile">
            {nav.map((item) => {
              if (item.kind === "group") {
                const active = isGroupActive(pathname, item.links);

                return (
                  <div key={item.label} className={styles.mobileGroup}>
                    <p
                      className={[
                        styles.mobileGroupLabel,
                        active ? styles.mobileGroupLabelActive : "",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                    >
                      {item.label}
                    </p>
                    <ul className={styles.mobileList}>
                      {item.links.map((link) => {
                        const linkActive = matchesRoute(pathname, link.href);
                        const linkClass = [
                          styles.mobileLink,
                          linkActive ? styles.mobileActive : "",
                        ]
                          .filter(Boolean)
                          .join(" ");

                        return (
                          <li key={`${item.label}-${link.label}`}>
                            <Link
                              href={link.href}
                              className={linkClass}
                              aria-current={linkActive ? "page" : undefined}
                              onClick={closeAll}
                            >
                              <span>{link.label}</span>
                              <ArrowRight
                                size={18}
                                strokeWidth={2}
                                aria-hidden="true"
                              />
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              }

              const active = matchesRoute(pathname, item.href);
              const linkClass = [
                styles.mobileTopLink,
                active ? styles.mobileActive : "",
              ]
                .filter(Boolean)
                .join(" ");

              if (isExternal(item.href)) {
                return (
                  <a
                    key={item.label}
                    href={item.href}
                    className={linkClass}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={closeAll}
                  >
                    <span>{item.label}</span>
                    <ArrowRight size={18} strokeWidth={2} aria-hidden="true" />
                  </a>
                );
              }

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={linkClass}
                  aria-current={active ? "page" : undefined}
                  onClick={closeAll}
                >
                  <span>{item.label}</span>
                  <ArrowRight size={18} strokeWidth={2} aria-hidden="true" />
                </Link>
              );
            })}
          </nav>

          <div className={styles.mobileFooter}>
            <Link
              href={headerCta.href}
              className={styles.mobilePanelCta}
              aria-current={ctaActive ? "page" : undefined}
              onClick={closeAll}
            >
              {headerCta.label}
              <ArrowRight size={18} strokeWidth={2.25} aria-hidden="true" />
            </Link>
            <p className={styles.mobileEyebrow}>{brand.eyebrow}</p>
          </div>
        </div>
      ) : null}
    </header>
  );
}
