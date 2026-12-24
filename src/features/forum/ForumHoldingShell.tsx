import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { GATEKEEPER_REGISTER_PATH } from "@/lib/gatekeeper/constants";
import { SITE_LOGO_PATH } from "@/lib/website/nav";
import { siteMontserrat } from "@/lib/website/site-font";
import styles from "./ForumHoldingShell.module.css";

/**
 * Compact public chrome for the retreat forum while the main website is held
 * under construction. It links only to the forum and retreat registration,
 * never to held marketing pages or the hidden CMS.
 */
export default function ForumHoldingShell({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div
      className={`${siteMontserrat.variable} ${styles.shell}`}
      data-surface="dlcf-site"
    >
      <a className={styles.skip} href="#main-content">
        Skip to content
      </a>

      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link
            href="/forum"
            className={styles.brand}
            aria-label="DLCF Lugbe community forum"
          >
            <span className={styles.mark}>
              <Image
                src={SITE_LOGO_PATH}
                alt=""
                width={40}
                height={40}
                priority
                className={styles.logo}
              />
            </span>
            <span className={styles.wordmark}>
              <span className={styles.wordmarkLead}>DLCF</span>{" "}
              <span className={styles.wordmarkTail}>Lugbe</span>
            </span>
            <span className={styles.forumLabel}>Community forum</span>
          </Link>

          <Link href={GATEKEEPER_REGISTER_PATH} className={styles.action}>
            <span className={styles.actionFull}>Retreat registration</span>
            <span className={styles.actionShort}>Register</span>
          </Link>
        </div>
      </header>

      <div className={styles.content}>{children}</div>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <span>DLCF Lugbe · Community forum</span>
          <Link href="/forum" className={styles.footerLink}>
            Back to forum
          </Link>
        </div>
      </footer>
    </div>
  );
}
