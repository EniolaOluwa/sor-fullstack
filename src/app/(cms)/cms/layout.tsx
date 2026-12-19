import type { Metadata } from "next";
import type { ReactNode } from "react";
import styles from "./layout.module.css";

/**
 * Root shell for the hidden website CMS. Never indexed, never linked from the
 * public site, and reachable only through the rewritten CMS_PATH.
 */
export const metadata: Metadata = {
  title: {
    default: "Website CMS",
    template: "%s · Website CMS",
  },
  robots: { index: false, follow: false, nocache: true },
  referrer: "no-referrer",
};

export default function CmsRootLayout({ children }: { children: ReactNode }) {
  return (
    <div className={styles.root} data-surface="cms">
      {children}
    </div>
  );
}
