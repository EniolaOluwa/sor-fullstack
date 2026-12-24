import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import ForumInviteCard from "@/features/gatekeeper/ForumInviteCard";
import GatekeeperPublicHeader from "@/features/gatekeeper/GatekeeperPublicHeader";
import IdCard from "@/features/gatekeeper/IdCard";
import { GATEKEEPER_THEME } from "@/lib/gatekeeper/constants";
import { buildGatekeeperCardData } from "@/server/gatekeeper/card";
import { getGatekeeperRegistrationByCardToken } from "@/server/services/gatekeeper";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Your ID card",
  description: `Download your participant ID card for ${GATEKEEPER_THEME}.`,
};

export const instant = false;

export default async function GatekeeperCardPage({
  params,
}: PageProps<"/gatekeeper/card/[token]">) {
  await connection();
  const { token } = await params;

  const registration = await getGatekeeperRegistrationByCardToken(token);
  if (!registration) notFound();

  const card = await buildGatekeeperCardData(registration);

  return (
    <div className={styles.page}>
      <GatekeeperPublicHeader participant />

      <main className={styles.main}>
        <div className={styles.heading}>
          <p className={styles.eyebrow}>Participant ID card</p>
          <h1 className={styles.title}>
            <span className={styles.titleLead}>Your</span>{" "}
            <span className={styles.titleTail}>Participant ID</span>
          </h1>
          <p className={styles.lead}>
            Download this card and keep it on your phone. Gate volunteers can
            scan the QR code to confirm that it is valid.
          </p>
        </div>

        <section className={styles.panel} aria-label="Your ID card">
          <IdCard card={card} />
        </section>

        <ForumInviteCard />

        <p className={styles.note}>
          This card link is private to you. If you lose it, contact the
          registration desk to get the link again. Scanning the QR code opens a
          verification page that shows only your name, registration number and
          groups.
        </p>
      </main>
    </div>
  );
}
