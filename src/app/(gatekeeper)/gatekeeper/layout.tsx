import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import {
  GATEKEEPER_BRAND,
  GATEKEEPER_THEME,
} from "@/lib/gatekeeper/constants";
import { siteMontserrat } from "@/lib/website/site-font";
import styles from "./layout.module.css";

export const metadata: Metadata = {
  title: {
    default: `${GATEKEEPER_BRAND} — ${GATEKEEPER_THEME}`,
    template: `%s — ${GATEKEEPER_BRAND}`,
  },
  description: `${GATEKEEPER_BRAND} registration and retreat check-in for ${GATEKEEPER_THEME}.`,
  applicationName: GATEKEEPER_BRAND,
  robots: { index: false, follow: false, nocache: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#071B30",
};

export default function GatekeeperRootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div
      className={`${siteMontserrat.variable} ${styles.surface}`}
      data-surface="dlcf-site"
    >
      {children}
    </div>
  );
}
