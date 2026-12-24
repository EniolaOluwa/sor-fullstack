import Image from "next/image";
import {
  GATEKEEPER_BRAND,
  GATEKEEPER_THEME,
} from "@/lib/gatekeeper/constants";
import { SITE_LOGO_PATH } from "@/lib/website/nav";
import styles from "./GatekeeperBrand.module.css";

type GatekeeperBrandProps = {
  className?: string;
  showTheme?: boolean;
  showProduct?: boolean;
  tone?: "dark" | "light";
};

/**
 * DLCF Lugbe website brand lockup with Gatekeeper as the product label.
 * Uses the same round white logo chip and two-weight Montserrat wordmark as
 * the public site header.
 */
export default function GatekeeperBrand({
  className,
  showTheme = true,
  showProduct = true,
  tone = "dark",
}: GatekeeperBrandProps) {
  return (
    <span
      className={[
        styles.brand,
        tone === "light" ? styles.light : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <span className={styles.mark}>
        <Image
          src={SITE_LOGO_PATH}
          alt=""
          width={44}
          height={44}
          className={styles.logo}
        />
      </span>
      <span className={styles.text}>
        <span className={styles.wordmark}>
          <span className={styles.wordmarkLead}>DLCF</span>{" "}
          <span className={styles.wordmarkTail}>Lugbe</span>
        </span>
        {showProduct ? (
          <span className={styles.product}>
            <span>{GATEKEEPER_BRAND}</span>
            {showTheme ? (
              <>
                <span className={styles.dot} aria-hidden="true">
                  ·
                </span>
                <span className={styles.theme}>{GATEKEEPER_THEME}</span>
              </>
            ) : null}
          </span>
        ) : null}
      </span>
    </span>
  );
}
