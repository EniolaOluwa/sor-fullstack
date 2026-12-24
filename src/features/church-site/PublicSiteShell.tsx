import type { ReactNode } from "react";
import { siteMontserrat } from "@/lib/website/site-font";
import { getSiteSettings } from "@/server/services/website-content";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";
import styles from "./PublicSiteShell.module.css";

/**
 * Shared public website chrome — header, footer, skip link and the DCLF site
 * surface (Montserrat + DCLM blue tokens). Used by the church pages and the
 * public testimony page so both share the same navigation and visual system.
 */
export default async function PublicSiteShell({
  children,
}: {
  children: ReactNode;
}) {
  const settings = await getSiteSettings();

  return (
    <div
      className={`${siteMontserrat.variable} ${styles.shell}`}
      data-surface="dlcf-site"
    >
      <a className={styles.skip} href="#main-content">
        Skip to content
      </a>
      <SiteHeader brand={settings.brand} />
      {children}
      <SiteFooter settings={settings} />
    </div>
  );
}
