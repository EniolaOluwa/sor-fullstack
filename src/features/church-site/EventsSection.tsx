import { CalendarDays } from "lucide-react";
import type { HomeContent } from "@/lib/website/schema";
import CtaLink from "./CtaLink";
import Reveal from "./Reveal";
import styles from "./EventsSection.module.css";

type EventsSectionProps = {
  events: HomeContent["events"];
};

export default function EventsSection({ events }: EventsSectionProps) {
  return (
    <section
      id="events"
      className={styles.section}
      aria-labelledby="events-title"
    >
      <div className={styles.glow} aria-hidden="true" />
      <div className={styles.container}>
        <Reveal>
          <div className={styles.grid}>
            <div className={styles.copy}>
              <p className={styles.eyebrow}>{events.eyebrow}</p>
              <h2 id="events-title" className={styles.title}>
                <span className={styles.titleLead}>{events.titleLead}</span>{" "}
                <span className={styles.titleTail}>{events.titleTail}</span>
              </h2>
              <p className={styles.body}>{events.body}</p>
              <CtaLink href={events.cta.href} tone="light">
                {events.cta.label}
              </CtaLink>
            </div>

            <aside className={styles.card} aria-label={events.card.eyebrow}>
              <div className={styles.cardHeader}>
                <p className={styles.cardEyebrow}>{events.card.eyebrow}</p>
                <span className={styles.cardIcon} aria-hidden="true">
                  <CalendarDays size={20} strokeWidth={2} />
                </span>
              </div>

              <ul className={styles.list}>
                {events.card.items.map((item) => (
                  <li key={item} className={styles.item}>
                    <span className={styles.bullet} aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>

              <p className={styles.cardFootnote}>
                {events.card.footnote}
              </p>
            </aside>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
