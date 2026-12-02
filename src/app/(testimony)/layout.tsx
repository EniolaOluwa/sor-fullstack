import type { ReactNode } from "react";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import VisitTracker from "@/features/analytics/VisitTracker";
import { instrumentSerif } from "@/features/testimony/fonts";
import logo from "@/features/testimony/assets/dlcflogo.jpeg";
import styles from "./layout.module.css";

/**
 * Standalone shell for the DLCF Lugbe Testimony product — a light, black-on-
 * white editorial system (see design.md §4.4). It shares no chrome, branding,
 * or analytics with the Sound of Revival surfaces, and records its own
 * product-scoped page views.
 */
export default function TestimonyLayout({ children }: { children: ReactNode }) {
  return (
    <div
      className={`${styles.shell} ${instrumentSerif.variable}`}
      data-surface="testimony"
    >
      <header className={styles.header}>
        <Link href="/testimony" className={styles.brand}>
          <Image
            src={logo}
            alt="DLCF Lugbe"
            width={44}
            height={44}
            priority
            className={styles.logo}
          />
          <span className={styles.brandText}>
            <span className={styles.brandName}>DLCF Lugbe</span>
            <span className={styles.brandSub}>Testimony</span>
          </span>
        </Link>
        <span className={styles.tagline}>Share what God has done</span>
      </header>

      <main className={styles.main}>{children}</main>

      <footer className={styles.footer}>
        <p>DLCF Lugbe · Testimony</p>
      </footer>

      <Suspense fallback={null}>
        <VisitTracker endpoint="/api/testimony/visit" />
      </Suspense>
    </div>
  );
}