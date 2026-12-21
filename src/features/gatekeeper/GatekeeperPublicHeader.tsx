import Link from "next/link";
import type { ReactNode } from "react";
import GatekeeperBrand from "./GatekeeperBrand";
import styles from "./GatekeeperPublicHeader.module.css";

type GatekeeperPublicHeaderProps = {
  action?: ReactNode;
  /** Participant-facing pages show the DLCF Lugbe brand only, without Gatekeeper wording. */
  participant?: boolean;
};

export default function GatekeeperPublicHeader({
  action,
  participant = false,
}: GatekeeperPublicHeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link
          href="/gatekeeper/register"
          className={styles.brandLink}
          aria-label={
            participant
              ? "DLCF Lugbe retreat registration"
              : "DLCF Lugbe Gatekeeper registration"
          }
        >
          <GatekeeperBrand showProduct={!participant} />
        </Link>
        {action ? <div className={styles.action}>{action}</div> : null}
      </div>
    </header>
  );
}
