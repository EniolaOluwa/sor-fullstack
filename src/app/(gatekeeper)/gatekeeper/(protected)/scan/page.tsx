import type { Metadata } from "next";
import QrScanner from "@/features/gatekeeper/QrScanner";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Scan ID",
};

export const instant = false;

export default function GatekeeperScanPage() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>Mobile validation</p>
        <h1 className={styles.title}>Scan ID card</h1>
        <p className={styles.lead}>
          Scan a participant&apos;s QR code to confirm that their Gatekeeper ID
          is valid.
        </p>
      </header>
      <QrScanner />
    </div>
  );
}
