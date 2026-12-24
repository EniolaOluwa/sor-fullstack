import Image from "next/image";
import type { PageHeroContent } from "@/lib/website/schema";
import styles from "./PageHero.module.css";

type PageHeroProps = {
  content: PageHeroContent;
};

/**
 * Compact dark hero for DLCF Lugbe subpages. The site header floats over it,
 * matching the homepage, so every subpage opens on a dark surface.
 */
export default function PageHero({ content }: PageHeroProps) {
  return (
    <section id="top" className={styles.hero} aria-labelledby="page-hero-title">
      {content.image ? (
        <>
          <div className={styles.media}>
            <Image
              src={content.image.src}
              alt={content.image.alt}
              fill
              priority
              sizes="100vw"
              className={styles.image}
              style={{ objectPosition: content.imagePosition ?? "50% 45%" }}
            />
          </div>
          <div className={styles.scrim} aria-hidden="true" />
        </>
      ) : (
        <div className={styles.plain} aria-hidden="true" />
      )}

      <div className={styles.inner}>
        <div className={styles.copy}>
          <p className={styles.eyebrow}>
            <span className={styles.dot} aria-hidden="true" />
            {content.eyebrow}
          </p>
          <h1 id="page-hero-title" className={styles.title}>
            <span className={styles.titleLead}>{content.titleLead}</span>
            <span className={styles.titleTail}>{content.titleTail}</span>
          </h1>
          <p className={styles.body}>{content.body}</p>
        </div>
      </div>
    </section>
  );
}
