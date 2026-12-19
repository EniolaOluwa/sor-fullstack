import Image from "next/image";
import { BookOpen, HandHeart, Heart, Music2, Users } from "lucide-react";
import CtaLink from "@/features/church-site/CtaLink";
import PageCta from "@/features/church-site/PageCta";
import PageHero from "@/features/church-site/PageHero";
import Reveal from "@/features/church-site/Reveal";
import type { AboutPageContent } from "@/lib/website/schema";
import common from "./subpage.module.css";
import styles from "./AboutPage.module.css";

const VALUE_ICONS = {
  word: BookOpen,
  prayer: HandHeart,
  worship: Music2,
  community: Users,
} as const;

type AboutPageProps = {
  content: AboutPageContent;
};

export default function AboutPage({ content }: AboutPageProps) {
  const { hero, who, values, dclm, cta } = content;

  return (
    <main id="main-content">
      <PageHero content={hero} />

      <section className={common.section} aria-labelledby="who-title">
        <div className={`${common.container} ${styles.whoGrid}`}>
          <Reveal>
            <div className={styles.whoCopy}>
              <p className={common.eyebrow}>{who.eyebrow}</p>
              <h2 id="who-title" className={common.title}>
                <span className={common.titleLead}>{who.titleLead}</span>{" "}
                <span className={common.titleTail}>{who.titleTail}</span>
              </h2>
              {who.paragraphs.map((paragraph) => (
                <p key={paragraph} className={common.body}>
                  {paragraph}
                </p>
              ))}
            </div>
          </Reveal>

          <Reveal>
            <div className={styles.whoMedia}>
              <figure className={styles.whoFigure}>
                <Image
                  src={who.image.src}
                  alt={who.image.alt}
                  fill
                  sizes="(max-width: 1023px) 90vw, 45vw"
                  className={styles.image}
                  style={{ objectPosition: "50% 38%" }}
                />
              </figure>
              <p className={styles.whoBadge}>
                <Heart size={16} strokeWidth={2.2} aria-hidden="true" />
                {who.badge}
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <section
        className={`${common.section} ${common.sectionPale}`}
        aria-labelledby="values-title"
      >
        <div className={common.container}>
          <Reveal>
            <div className={styles.valuesHead}>
              <p className={common.eyebrow}>{values.eyebrow}</p>
              <h2
                id="values-title"
                className={`${common.title} ${common.titleLarge} ${styles.valuesTitle}`}
              >
                <span className={common.titleLead}>{values.titleLead}</span>{" "}
                <span className={common.titleTail}>{values.titleTail}</span>
              </h2>
            </div>
          </Reveal>

          <Reveal>
            <ul className={styles.valuesGrid}>
              {values.items.map((item) => {
                const Icon = VALUE_ICONS[item.icon];
                return (
                  <li key={item.title} className={styles.valueCard}>
                    <span className={styles.valueIcon} aria-hidden="true">
                      <Icon size={22} strokeWidth={2} />
                    </span>
                    <h3 className={styles.valueTitle}>{item.title}</h3>
                    <p className={styles.valueBody}>{item.body}</p>
                  </li>
                );
              })}
            </ul>
          </Reveal>
        </div>
      </section>

      <section className={common.section} aria-labelledby="dclm-title">
        <div className={`${common.container} ${styles.dclmGrid}`}>
          <Reveal>
            <div className={styles.dclmHeading}>
              <p className={common.eyebrow}>{dclm.eyebrow}</p>
              <h2
                id="dclm-title"
                className={`${common.title} ${common.titleLarge} ${styles.dclmTitle}`}
              >
                <span className={common.titleLead}>{dclm.titleLead}</span>{" "}
                <span className={common.titleTail}>{dclm.titleTail}</span>
              </h2>
            </div>
          </Reveal>

          <Reveal>
            <div className={styles.dclmBody}>
              {dclm.paragraphs.map((paragraph) => (
                <p key={paragraph} className={common.body}>
                  {paragraph}
                </p>
              ))}
              <CtaLink href={dclm.cta.href} tone="outline">
                {dclm.cta.label}
              </CtaLink>
            </div>
          </Reveal>
        </div>
      </section>

      <PageCta content={cta} />
    </main>
  );
}
