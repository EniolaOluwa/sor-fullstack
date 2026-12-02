import type { Metadata } from "next";
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { logout } from "@/features/auth/actions";
import AdminNav from "@/features/testimony/AdminNav";
import { instrumentSerif } from "@/features/testimony/fonts";
import logo from "@/features/testimony/assets/dlcflogo.jpeg";
import { getCurrentAdmin } from "@/server/auth/guards";
import styles from "./layout.module.css";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

/**
 * Auth-gated shell for the standalone Testimony product's admin. It shares the
 * existing session/login (`getCurrentAdmin`, `/admin/login`) but has its own
 * chrome, routes, and data — and adopts the public page's light DLCF theme.
 */
export const instant = false;

export default async function TestimonyAdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  await connection();

  const admin = await getCurrentAdmin();

  if (!admin) {
    redirect("/admin/login");
  }

  return (
    <div
      className={`${styles.shell} ${instrumentSerif.variable}`}
      data-surface="testimony"
    >
      <aside className={styles.sidebar}>
        <div className={styles.sidebarTop}>
          <Link href="/testimony/admin" className={styles.brand}>
            <Image
              src={logo}
              alt="DLCF Lugbe"
              width={40}
              height={40}
              priority
              className={styles.logo}
            />
            <span className={styles.brandText}>
              <span className={styles.brandName}>DLCF Lugbe</span>
              <span className={styles.brandSub}>Testimony Admin</span>
            </span>
          </Link>

          <AdminNav />
        </div>

        <div className={styles.sidebarBottom}>
          <Link href="/testimony" target="_blank" className={styles.viewLink}>
            View public page ↗
          </Link>
          <span className={styles.user}>{admin.name}</span>
          <form action={logout}>
            <button type="submit" className={styles.signOut}>
              Sign out
            </button>
          </form>
        </div>
      </aside>

      <main className={styles.main}>{children}</main>
    </div>
  );
}