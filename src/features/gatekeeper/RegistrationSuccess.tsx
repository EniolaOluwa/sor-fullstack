"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import type { GatekeeperCardData } from "@/lib/gatekeeper/card";
import ForumInviteCard from "./ForumInviteCard";
import GatekeeperButton from "./GatekeeperButton";
import IdCard from "./IdCard";
import styles from "./RegistrationSuccess.module.css";

type RegistrationSuccessProps = {
  card: GatekeeperCardData;
  onRegisterAnother: () => void;
};

export default function RegistrationSuccess({
  card,
  onRegisterAnother,
}: RegistrationSuccessProps) {
  const panelRef = useRef<HTMLElement>(null);

  // On phones the form's submit button sits far below the confirmation, so
  // bring the new state into view once it replaces the form.
  useEffect(() => {
    const panel = panelRef.current;
    if (!panel || !window.matchMedia("(max-width: 640px)").matches) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    panel.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
  }, []);

  return (
    <section
      ref={panelRef}
      className={styles.panel}
      aria-labelledby="registration-success-heading"
      aria-live="polite"
    >
      <header className={styles.hero}>
        <span className={styles.mark} aria-hidden="true">
          <Check size={28} strokeWidth={2.4} />
        </span>
        <p className={styles.eyebrow}>Registration complete</p>
        <h2 id="registration-success-heading" className={styles.title}>
          You&apos;re registered.
        </h2>
        <p className={styles.lead}>
          Your Bible study group is assigned and your participant ID is ready.
          Save it and keep it handy for retreat entry.
        </p>
      </header>

      <div className={styles.idBlock}>
        <IdCard card={card} compact />
        <Link href={card.cardUrl} className={styles.cardLink}>
          Open full card page
          <ArrowUpRight size={14} strokeWidth={2.2} aria-hidden="true" />
        </Link>
      </div>

      <ForumInviteCard />

      <div className={styles.footerAction}>
        <GatekeeperButton
          type="button"
          variant="ghost"
          onClick={onRegisterAnother}
        >
          Register another person
        </GatekeeperButton>
      </div>
    </section>
  );
}
