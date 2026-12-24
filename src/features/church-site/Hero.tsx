import Image from "next/image";
import { ArrowDown } from "lucide-react";
import type { HomeContent } from "@/lib/website/schema";
import CtaLink from "./CtaLink";
import styles from "./Hero.module.css";

type HeroProps = {
  hero: HomeContent["hero"];
};

export default function Hero({ hero }: HeroProps) {
  return (
    <section id="top" className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.media}>
        <Image
          src={hero.image.src}
          alt={hero.image.alt}
          fill
          priority
          sizes="100vw"
          className={styles.image}
        />
      </div>
      <div className={styles.scrim} aria-hidden="true" />

      <div className={styles.inner}>
        <div className={styles.copy}>
          <p className={styles.eyebrow}>
            <span className={styles.dot} aria-hidden="true" />
            {hero.eyebrow}
          </p>

          <h1 id="hero-title" className={styles.title}>
            <span className={styles.titleLead}>{hero.headingLead}</span>
            <span className={styles.titleTail}>
              {hero.headingTail} <strong>{hero.headingEmphasis}</strong>
            </span>
          </h1>

          <p className={styles.subline}>{hero.subline}</p>

          <div className={styles.actions}>
            <CtaLink href={hero.primaryCta.href}>
              {hero.primaryCta.label}
            </CtaLink>
          </div>
        </div>

        <a href="#visit" className={styles.scrollCue}>
          <span>{hero.scrollLabel}</span>
          <span className={styles.scrollIcon} aria-hidden="true">
            <ArrowDown size={16} strokeWidth={2} />
          </span>
        </a>
      </div>
    </section>
  );
}
