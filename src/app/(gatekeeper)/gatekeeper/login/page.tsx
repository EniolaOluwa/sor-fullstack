import type { Metadata } from "next";
import Link from "next/link";
import GatekeeperFlyer from "@/features/gatekeeper/GatekeeperFlyer";
import GatekeeperPublicHeader from "@/features/gatekeeper/GatekeeperPublicHeader";
import GatekeeperLoginForm from "@/features/gatekeeper/LoginForm";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Sign in",
};

export default function GatekeeperLoginPage() {
  return (
    <div className={styles.page}>
      <GatekeeperPublicHeader
        action={
          <Link href="/gatekeeper/register" className={styles.headerCta}>
            Register
          </Link>
        }
      />

      <main className={styles.layout}>
        <section className={styles.showcase}>
          <header className={styles.intro}>
            <p className={styles.eyebrow}>Retreat registration desk</p>
            <h1 className={styles.title}>
              <span className={styles.titleLead}>Fresh Focus on</span>{" "}
              <span className={styles.titleTail}>Jesus Our Redeemer</span>
            </h1>
          </header>

          <GatekeeperFlyer />
        </section>

        <section className={styles.card} aria-labelledby="login-heading">
          <p className={styles.cardKicker}>Protected area</p>
          <h2 id="login-heading" className={styles.cardTitle}>
            Gatekeeper sign in
          </h2>
          <p className={styles.cardHint}>
            Use your admin account or the dedicated Gatekeeper credentials.
          </p>
          <GatekeeperLoginForm />
        </section>
      </main>
    </div>
  );
}
