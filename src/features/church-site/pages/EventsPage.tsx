import Image from "next/image";
import { CalendarDays, Clock, MapPin } from "lucide-react";
import CtaLink from "@/features/church-site/CtaLink";
import PageCta from "@/features/church-site/PageCta";
import PageHero from "@/features/church-site/PageHero";
import Reveal from "@/features/church-site/Reveal";
import { isPlaceholder } from "@/lib/website/placeholders";
import type {
  EventsPageContent,
  SiteSettings,
} from "@/lib/website/schema";
import common from "./subpage.module.css";
import styles from "./EventsPage.module.css";

type EventsPageProps = {
  content: EventsPageContent;
  contact: SiteSettings["contact"];
};

export default function EventsPage({ content, contact }: EventsPageProps) {
  const { hero, recurring, upcoming, cta } = content;
  const addressLine = contact.addressLines.join(", ");
  const addressIsPlaceholder = contact.addressLines.some((line) =>
    isPlaceholder(line),
  );

  return (
    <main id="main-content">
      <PageHero content={hero} />

      <section
        className={`${common.section} ${common.sectionMist}`}
        aria-labelledby="recurring-title"
      >
        <div className={common.container}>
          <Reveal>
            <div className={common.splitHead}>
              <div className={styles.heading}>
                <p className={common.eyebrow}>{recurring.eyebrow}</p>
                <h2
                  id="recurring-title"
                  className={`${common.title} ${common.titleLarge}`}
                >
                  <span className={common.titleLead}>
                    {recurring.titleLead}
                  </span>{" "}
                  <span className={common.titleTail}>
                    {recurring.titleTail}
                  </span>
                </h2>
              </div>
              <p className={`${common.body} ${common.splitBody}`}>
                {recurring.body}
              </p>
            </div>
          </Reveal>

          <Reveal>
            <div className={styles.recurringGrid}>
              {recurring.items.map((item) => (
                <article key={item.title} className={styles.gatheringCard}>
                  <div className={styles.media}>
                    <Image
                      src={item.image.src}
                      alt={item.image.alt}
                      fill
                      sizes="(max-width: 860px) 92vw, 46vw"
                      className={styles.image}
                      style={{ objectPosition: "50% 42%" }}
                    />
                    <span className={styles.tag}>{item.tag}</span>
                  </div>

                  <div className={styles.cardBody}>
                    <h3 className={styles.cardTitle}>{item.title}</h3>
                    <p className={styles.cardCopy}>{item.body}</p>

                    <dl className={styles.metaList}>
                      <div className={styles.metaRow}>
                        <dt className={styles.metaTerm}>
                          <span className={styles.metaIcon} aria-hidden="true">
                            <Clock size={16} strokeWidth={2} />
                          </span>
                          When
                        </dt>
                        <dd
                          className={styles.metaValue}
                          data-placeholder={
                            isPlaceholder(item.when) ? "true" : undefined
                          }
                        >
                          {item.when}
                        </dd>
                      </div>
                      <div className={styles.metaRow}>
                        <dt className={styles.metaTerm}>
                          <span className={styles.metaIcon} aria-hidden="true">
                            <MapPin size={16} strokeWidth={2} />
                          </span>
                          Where
                        </dt>
                        <dd
                          className={styles.metaValue}
                          data-placeholder={
                            addressIsPlaceholder ? "true" : undefined
                          }
                        >
                          {addressLine}
                        </dd>
                      </div>
                    </dl>

                    <CtaLink href={item.cta.href}>{item.cta.label}</CtaLink>
                  </div>
                </article>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className={common.section} aria-labelledby="upcoming-title">
        <div className={`${common.container} ${styles.upcomingGrid}`}>
          <Reveal>
            <div className={styles.upcomingCopy}>
              <p className={common.eyebrow}>{upcoming.eyebrow}</p>
              <h2 id="upcoming-title" className={common.title}>
                <span className={common.titleLead}>{upcoming.titleLead}</span>{" "}
                <span className={common.titleTail}>{upcoming.titleTail}</span>
              </h2>
              <p className={common.body}>{upcoming.body}</p>
            </div>
          </Reveal>

          <Reveal>
            {upcoming.items.length > 0 ? (
              <ol className={styles.eventList}>
                {upcoming.items.map((event) => (
                  <li key={`${event.date}-${event.title}`} className={styles.eventCard}>
                    <div className={styles.eventDate}>
                      <CalendarDays size={20} strokeWidth={2} aria-hidden="true" />
                      <span>{event.date}</span>
                    </div>
                    <div className={styles.eventBody}>
                      <h3 className={styles.eventTitle}>{event.title}</h3>
                      <p className={styles.eventDescription}>
                        {event.description}
                      </p>
                      <p className={styles.eventMeta}>
                        {[event.time, event.location]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                      {event.cta ? (
                        <CtaLink href={event.cta.href} tone="inline">
                          {event.cta.label}
                        </CtaLink>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <div className={styles.emptyCard}>
                <span className={styles.emptyIcon} aria-hidden="true">
                  <CalendarDays size={24} strokeWidth={2} />
                </span>
                <h3 className={styles.emptyTitle}>{upcoming.empty.title}</h3>
                <p className={styles.emptyBody}>{upcoming.empty.body}</p>
                <div className={common.actionRow}>
                  <CtaLink href={upcoming.empty.cta.href}>
                    {upcoming.empty.cta.label}
                  </CtaLink>
                  <CtaLink href={upcoming.empty.secondary.href} tone="inline">
                    {upcoming.empty.secondary.label}
                  </CtaLink>
                </div>
              </div>
            )}
          </Reveal>
        </div>
      </section>

      <PageCta content={cta} />
    </main>
  );
}
