import type { PageCtaContent } from "@/lib/website/schema";
import CtaLink from "./CtaLink";
import Reveal from "./Reveal";
import styles from "./PageCta.module.css";

type PageCtaProps = {
  content: PageCtaContent;
};

/** Shared closing call-to-action band for DLCF Lugbe subpages. */
export default function PageCta({ content }: PageCtaProps) {
  return (
    <section className={styles.section} aria-labelledby="page-cta-title">
      <div className={styles.container}>
        <Reveal>
          <div className={styles.panel}>
            <div className={styles.glow} aria-hidden="true" />
            <div className={styles.ring} aria-hidden="true" />

            <div className={styles.copy}>
              <p className={styles.eyebrow}>{content.eyebrow}</p>
              <h2 id="page-cta-title" className={styles.title}>
                <span className={styles.titleLead}>{content.titleLead}</span>{" "}
                <span className={styles.titleTail}>{content.titleTail}</span>
              </h2>
              <p className={styles.body}>{content.body}</p>
            </div>

            <div className={styles.actions}>
              <CtaLink href={content.primary.href} tone="light">
                {content.primary.label}
              </CtaLink>
              {content.secondary ? (
                <CtaLink href={content.secondary.href} tone="inlineLight">
                  {content.secondary.label}
                </CtaLink>
              ) : null}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
