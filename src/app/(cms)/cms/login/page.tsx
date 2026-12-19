import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import CmsLoginForm from "@/features/cms/CmsLoginForm";
import { cmsPath } from "@/lib/cms/constants";
import { SITE_LOGO_PATH } from "@/lib/website/nav";
import { getCurrentCmsUser } from "@/server/cms/guards";
import styles from "./page.module.css";

export const instant = false;

export const metadata: Metadata = {
  title: "Sign in",
};

export default async function CmsLoginPage() {
  await connection();

  const user = await getCurrentCmsUser();
  if (user) redirect(cmsPath());

  return (
    <main className={styles.page}>
      <div className={styles.card}>
        <div className={styles.brand}>
          <span className={styles.brandMark}>
            <Image
              src={SITE_LOGO_PATH}
              alt=""
              width={48}
              height={48}
              className={styles.brandLogo}
              priority
            />
          </span>
          <div>
            <p className={styles.kicker}>DLCF Lugbe</p>
            <p className={styles.brandName}>Content studio</p>
          </div>
        </div>

        <div className={styles.intro}>
          <h1 className={styles.title}>Sign in</h1>
          <p className={styles.lead}>
            Internal content management for the church website.
          </p>
        </div>

        <CmsLoginForm />

        <p className={styles.note}>
          Accounts are managed by the website owner. If you need access, ask
          them to create an editor account for you.
        </p>
      </div>
    </main>
  );
}
