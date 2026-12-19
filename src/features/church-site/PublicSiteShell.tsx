import type { ReactNode } from "react";
import { Montserrat } from "next/font/google";
import { getSiteSettings } from "@/server/services/website-content";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";
import styles from "./PublicSiteShell.module.css";

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
  display: "swap",
});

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
      className={`${montserrat.variable} ${styles.shell}`}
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
