import type { Metadata } from "next";
import GatekeeperFlyer from "@/features/gatekeeper/GatekeeperFlyer";
import GatekeeperPublicHeader from "@/features/gatekeeper/GatekeeperPublicHeader";
import RegistrationForm from "@/features/gatekeeper/RegistrationForm";
import { GATEKEEPER_THEME } from "@/lib/gatekeeper/constants";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Register",
  description: `Register for ${GATEKEEPER_THEME} and get your retreat ID card.`,
};

export default function GatekeeperRegisterPage() {
  return (
    <div className={styles.page}>
      <GatekeeperPublicHeader participant />

      <main className={styles.main}>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>Retreat registration</p>
          <h1 className={styles.title}>
            <span className={styles.titleLead}>Fresh Focus on</span>{" "}
            <span className={styles.titleTail}>Jesus Our Redeemer</span>
          </h1>
        </header>

        <section aria-label="Retreat flyer">
          <GatekeeperFlyer />
        </section>

        <section className={styles.card} aria-labelledby="registration-heading">
          <div className={styles.cardHead}>
            <p className={styles.cardKicker}>Retreat registration</p>
            <h2 id="registration-heading" className={styles.cardTitle}>
              Participant registration
            </h2>
            <p className={styles.cardHint}>
              Every field is required. Your ID card is generated immediately
              after registration.
            </p>
          </div>
          <RegistrationForm />
        </section>

        <p className={styles.foot}>
          DLCF Lugbe · {GATEKEEPER_THEME}
        </p>
      </main>
    </div>
  );
}
