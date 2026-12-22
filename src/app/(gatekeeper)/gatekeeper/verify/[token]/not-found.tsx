import { ShieldX } from "lucide-react";
import GatekeeperPublicHeader from "@/features/gatekeeper/GatekeeperPublicHeader";
import styles from "./page.module.css";

export default function GatekeeperVerifyNotFound() {
  return (
    <div className={styles.page}>
      <GatekeeperPublicHeader participant />

      <main className={styles.main}>
        <section className={styles.invalidCard} aria-labelledby="invalid-heading">
          <span className={styles.invalidIcon} aria-hidden="true">
            <ShieldX size={36} strokeWidth={2.1} />
          </span>
          <p className={styles.invalidStatus}>Not recognised</p>
          <h1 id="invalid-heading" className={styles.invalidTitle}>
            ID card not recognised
          </h1>
          <p className={styles.note}>
            This QR code does not match an active retreat registration. The
            card may have been removed or the QR code may not be genuine.
          </p>
        </section>
      </main>
    </div>
  );
}
