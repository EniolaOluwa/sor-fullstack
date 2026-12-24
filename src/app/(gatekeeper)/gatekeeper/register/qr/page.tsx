import type { Metadata } from "next";
import QRCode from "qrcode";
import GatekeeperBrand from "@/features/gatekeeper/GatekeeperBrand";
import RegistrationWelcomeToasts from "@/features/gatekeeper/RegistrationWelcomeToasts";
import { GATEKEEPER_THEME } from "@/lib/gatekeeper/constants";
import { gatekeeperRegisterUrl } from "@/lib/gatekeeper/urls";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Registration QR",
  description: `Scan to register for ${GATEKEEPER_THEME}.`,
};

export default async function GatekeeperRegisterQrPage() {
  const registerUrl = gatekeeperRegisterUrl();
  const qrSvg = await QRCode.toString(registerUrl, {
    type: "svg",
    errorCorrectionLevel: "M",
    margin: 2,
    width: 1024,
  });

  return (
    <div className={styles.page}>
      <main className={styles.layout}>
        <section className={styles.copy}>
          <GatekeeperBrand
            tone="light"
            showProduct={false}
            className={styles.brand}
          />

          <div className={styles.copyBody}>
            <p className={styles.eyebrow}>Retreat registration</p>
            <h1 className={styles.title}>
              <span className={styles.titleLead}>Fresh Focus on</span>{" "}
              <span className={styles.titleTail}>Jesus Our Redeemer</span>
            </h1>
            <p className={styles.lead}>
              Scan the QR code to register and receive your participant ID card.
            </p>
          </div>

          <p className={styles.url}>{registerUrl}</p>
        </section>

        <section className={styles.qrCard} aria-label="Registration QR code">
          <div
            className={styles.qrCode}
            role="img"
            aria-label={`QR code to register at ${registerUrl}`}
            dangerouslySetInnerHTML={{ __html: qrSvg }}
          />
          <p className={styles.qrCaption}>Scan to register</p>
        </section>
      </main>

      <RegistrationWelcomeToasts />
    </div>
  );
}
