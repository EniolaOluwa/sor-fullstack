import Image from "next/image";
import styles from "./GatekeeperFlyer.module.css";

/** Shared uncropped retreat flyer used by the public registration and login pages. */
export default function GatekeeperFlyer() {
  return (
    <div className={styles.frame}>
      <Image
        src="/gatekeeper/register-flyer.jpeg"
        alt="Fresh Focus on Jesus Our Redeemer — Deeper Life December Global Retreat 2026, December 24–28, Deeper Life Bible Church, Lugbe Region Headquarters, Aco Estate, with Pastor Dr. W.F. Kumuyi."
        width={1600}
        height={1120}
        priority
        unoptimized
        className={styles.image}
      />
    </div>
  );
}
