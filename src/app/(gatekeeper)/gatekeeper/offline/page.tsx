import type { Metadata } from "next";
import { WifiOff } from "lucide-react";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Offline",
};

export default function GatekeeperOfflinePage() {
  return (
    <div className={styles.page}>
      <main className={styles.panel}>
        <span className={styles.icon} aria-hidden="true">
          <WifiOff size={30} strokeWidth={2} />
        </span>
        <p className={styles.brand}>DLCF Lugbe · Gatekeeper</p>
        <h1 className={styles.title}>You&apos;re offline</h1>
        <p className={styles.text}>
          Reconnect to the internet to view registrations, download ID cards or
          verify a QR code.
        </p>
        <p className={styles.privacy}>
          Participant information is never stored for offline use on this
          device.
        </p>
        <a href="/gatekeeper" className={styles.retry}>
          Try again
        </a>
      </main>
    </div>
  );
}
