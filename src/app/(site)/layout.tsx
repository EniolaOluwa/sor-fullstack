import type { ReactNode } from "react";
import { Montserrat } from "next/font/google";
import SiteFooter from "@/features/church-site/SiteFooter";
import SiteHeader from "@/features/church-site/SiteHeader";
import styles from "./layout.module.css";

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
  display: "swap",
});

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div
      className={`${montserrat.variable} ${styles.shell}`}
      data-surface="dlcf-site"
    >
      <a className={styles.skip} href="#main-content">
        Skip to content
      </a>
      <SiteHeader />
      {children}
      <SiteFooter />
    </div>
  );
}
