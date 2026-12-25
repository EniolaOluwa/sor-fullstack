import type { ReactNode } from "react";
import { siteMontserrat } from "@/lib/website/site-font";
import styles from "./layout.module.css";

/**
 * Standalone shell for the December Retreat photo booth. Uses the DLCF website
 * design tokens and Montserrat, but deliberately mounts no public site header
 * or footer so the route works while the main website is still held.
 */
export default function PhotoBoothLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div
      className={`${siteMontserrat.variable} ${styles.surface}`}
      data-surface="dlcf-site"
    >
      {children}
    </div>
  );
}
