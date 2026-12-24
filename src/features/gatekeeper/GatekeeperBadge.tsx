import type { ReactNode } from "react";
import styles from "./GatekeeperBadge.module.css";

type GatekeeperBadgeProps = {
  tone?: "blue" | "neutral" | "success" | "danger" | "warning";
  children: ReactNode;
};

export default function GatekeeperBadge({
  tone = "neutral",
  children,
}: GatekeeperBadgeProps) {
  return (
    <span className={`${styles.badge} ${styles[tone]}`}>{children}</span>
  );
}
