import { IdCard as IdCardIcon } from "lucide-react";
import GatekeeperPublicHeader from "@/features/gatekeeper/GatekeeperPublicHeader";
import styles from "./page.module.css";

export default function GatekeeperCardNotFound() {
  return (
    <div className={styles.page}>
      <GatekeeperPublicHeader participant />
      <main className={styles.notFound}>
        <span className={styles.notFoundIcon} aria-hidden="true">
          <IdCardIcon size={28} strokeWidth={2} />
        </span>
        <h1 className={styles.notFoundTitle}>ID card not found</h1>
        <p className={styles.notFoundText}>
          This card link is not valid or the registration has been removed.
          Please contact the registration desk to get your link again.
        </p>
      </main>
    </div>
  );
}
