import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { BadgeCheck } from "lucide-react";
import GatekeeperPublicHeader from "@/features/gatekeeper/GatekeeperPublicHeader";
import {
  GATEKEEPER_THEME,
  gatekeeperBibleStudyGroupLabel,
  gatekeeperGroupLabels,
} from "@/lib/gatekeeper/constants";
import { getGatekeeperRegistrationByVerifyToken } from "@/server/services/gatekeeper";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Verify ID card",
  description: "Verify a participant ID card for the retreat.",
};

export const instant = false;

export default async function GatekeeperVerifyPage({
  params,
}: PageProps<"/gatekeeper/verify/[token]">) {
  await connection();
  const { token } = await params;

  const registration = await getGatekeeperRegistrationByVerifyToken(token);
  if (!registration) notFound();

  return (
    <div className={styles.page}>
      <GatekeeperPublicHeader participant />

      <main className={styles.main}>
        <section className={styles.validCard} aria-labelledby="verify-heading">
          <span className={styles.validIcon} aria-hidden="true">
            <BadgeCheck size={36} strokeWidth={2.1} />
          </span>
          <p className={styles.status}>Valid Participant ID</p>
          <h1 id="verify-heading" className={styles.name}>
            {registration.fullName}
          </h1>
          <p className={styles.number}>{registration.registrationNumber}</p>

          <dl className={styles.details}>
            <div className={styles.detail}>
              <dt>Group</dt>
              <dd>{gatekeeperGroupLabels[registration.group]}</dd>
            </div>
            {registration.bibleStudyGroup !== null ? (
              <div className={styles.detail}>
                <dt>Bible study group</dt>
                <dd>
                  {gatekeeperBibleStudyGroupLabel(registration.bibleStudyGroup)}
                </dd>
              </div>
            ) : null}
            <div className={styles.detail}>
              <dt>Retreat</dt>
              <dd>{GATEKEEPER_THEME}</dd>
            </div>
          </dl>
        </section>

        <p className={styles.note}>
          This QR code matches an active registration. Confirm that the name on
          the card matches this verification page.
        </p>
      </main>
    </div>
  );
}
