import Link from "next/link";
import type { ReactNode } from "react";
import GatekeeperBrand from "./GatekeeperBrand";
import styles from "./GatekeeperPublicHeader.module.css";

type GatekeeperPublicHeaderProps = {
  action?: ReactNode;
};

export default function GatekeeperPublicHeader({
  action,
}: GatekeeperPublicHeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link
          href="/gatekeeper/register"
          className={styles.brandLink}
          aria-label="DLCF Lugbe Gatekeeper registration"
        >
          <GatekeeperBrand />
        </Link>
        {action ? <div className={styles.action}>{action}</div> : null}
      </div>
    </header>
  );
}
