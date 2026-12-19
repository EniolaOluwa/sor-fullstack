import Image from "next/image";
import { Clock, MessageCircle } from "lucide-react";
import CtaLink from "@/features/church-site/CtaLink";
import PageCta from "@/features/church-site/PageCta";
import PageHero from "@/features/church-site/PageHero";
import Reveal from "@/features/church-site/Reveal";
import { isPlaceholder } from "@/lib/website/placeholders";
import type { MinistriesPageContent } from "@/lib/website/schema";
import common from "./subpage.module.css";
import styles from "./MinistriesPage.module.css";

const DETAIL_ICONS = {
  clock: Clock,
  message: MessageCircle,
} as const;

type MinistriesPageProps = {
  content: MinistriesPageContent;
};

export default function MinistriesPage({ content }: MinistriesPageProps) {
  const { hero, intro, spotlights, beyond, cta } = content;

  return (
    <main id="main-content">
      <PageHero content={hero} />

      <section className={common.section} aria-labelledby="ministries-intro-title">
        <div className={common.container}>
          <Reveal>
            <div className={common.splitHead}>
              <div className={styles.introHeading}>
                <p className={common.eyebrow}>{intro.eyebrow}</p>
                <h2
                  id="ministries-intro-title"
                  className={`${common.title} ${common.titleLarge}`}
                >
                  <span className={common.titleLead}>{intro.titleLead}</span>{" "}
                  <span className={common.titleTail}>{intro.titleTail}</span>
                </h2>
              </div>
              <p className={`${common.body} ${common.splitBody}`}>
                {intro.body}
              </p>
            </div>
          </Reveal>

          <div className={styles.spotlights}>
            {spotlights.map((spotlight, index) => {
              const Icon = DETAIL_ICONS[spotlight.detailIcon];
              const reversed = index % 2 === 1;

              return (
                <article
                  key={spotlight.id}
                  id={spotlight.id}
                  className={`${styles.spotlight} ${reversed ? styles.reversed : ""}`}
                  aria-labelledby={`${spotlight.id}-title`}
                >
                  <Reveal className={styles.mediaWrap}>
                    <div className={styles.media}>
                      <Image
                        src={spotlight.image.src}
                        alt={spotlight.image.alt}
                        fill
                        sizes="(max-width: 1023px) 92vw, 48vw"
                        className={styles.image}
                        style={{
                          objectPosition: spotlight.imagePosition ?? "50% 45%",
                        }}
                      />
                      <span className={styles.tag}>{spotlight.tag}</span>
                    </div>
                  </Reveal>

                  <Reveal className={styles.copyWrap}>
                    <div className={styles.copy}>
                      <p className={styles.index} aria-hidden="true">
                        {spotlight.index}
                        <span className={styles.indexLine} />
                      </p>
                      <h3
                        id={`${spotlight.id}-title`}
                        className={styles.title}
                      >
                        {spotlight.title}
                      </h3>
                      <p className={styles.lead}>{spotlight.lead}</p>
                      {spotlight.paragraphs.map((paragraph) => (
                        <p key={paragraph} className={styles.paragraph}>
                          {paragraph}
                        </p>
                      ))}

                      <div className={styles.detail}>
                        <span className={styles.detailIcon} aria-hidden="true">
                          <Icon size={20} strokeWidth={2} />
                        </span>
                        <div className={styles.detailText}>
                          <p className={styles.detailLabel}>
                            {spotlight.detailLabel}
                          </p>
                          <p
                            className={styles.detailValue}
                            data-placeholder={
                              isPlaceholder(spotlight.detailValue)
                                ? "true"
                                : undefined
                            }
                          >
                            {spotlight.detailValue}
                          </p>
                        </div>
                      </div>

                      <CtaLink href={spotlight.cta.href}>
                        {spotlight.cta.label}
                      </CtaLink>
                    </div>
                  </Reveal>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section
        className={`${common.section} ${common.sectionPale}`}
        aria-labelledby="beyond-title"
      >
        <div className={common.container}>
          <Reveal>
            <div className={common.splitHead}>
              <div className={styles.beyondHeading}>
                <p className={common.eyebrow}>{beyond.eyebrow}</p>
                <h2
                  id="beyond-title"
                  className={`${common.title} ${common.titleLarge}`}
                >
                  <span className={common.titleLead}>{beyond.titleLead}</span>{" "}
                  <span className={common.titleTail}>{beyond.titleTail}</span>
                </h2>
              </div>
              <p className={`${common.body} ${common.splitBody}`}>
                {beyond.body}
              </p>
            </div>
          </Reveal>

          <Reveal>
            <ul className={styles.resourceGrid}>
              {beyond.links.map((link) => (
                <li key={link.label} className={styles.resourceItem}>
                  <article className={styles.resourceCard}>
                    <h3 className={styles.resourceTitle}>{link.label}</h3>
                    <p className={styles.resourceBody}>{link.description}</p>
                    <CtaLink href={link.href} tone="inline">
                      Open resource
                    </CtaLink>
                  </article>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      <PageCta content={cta} />
    </main>
  );
}
