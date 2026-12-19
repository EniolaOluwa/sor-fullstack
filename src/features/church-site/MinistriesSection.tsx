import Image from "next/image";
import type { HomeContent } from "@/lib/website/schema";
import CtaLink from "./CtaLink";
import Reveal from "./Reveal";
import styles from "./MinistriesSection.module.css";

type MinistriesSectionProps = {
  ministries: HomeContent["ministries"];
};

const CARD_POSITIONS = ["50% 46%", "50% 42%", "50% 24%"];

export default function MinistriesSection({
  ministries,
}: MinistriesSectionProps) {
  return (
    <section
      id="ministries"
      className={styles.section}
      aria-labelledby="ministries-title"
    >
      <div className={styles.container}>
        <Reveal>
          <div className={styles.head}>
            <div className={styles.headingColumn}>
              <p className={styles.eyebrow}>{ministries.eyebrow}</p>
              <h2 id="ministries-title" className={styles.title}>
                {ministries.title}
              </h2>
            </div>
            <p className={styles.headBody}>{ministries.body}</p>
          </div>
        </Reveal>

        <Reveal>
          <div className={styles.grid}>
            {ministries.cards.map((card, index) => (
              <article key={card.title} className={styles.card}>
                <div className={styles.media}>
                  <Image
                    src={card.image.src}
                    alt={card.image.alt}
                    fill
                    sizes="(max-width: 900px) 90vw, 30vw"
                    className={styles.image}
                    style={{
                      objectPosition:
                        CARD_POSITIONS[index] ?? "50% 45%",
                    }}
                  />
                  <span className={styles.tag}>{card.tag}</span>
                </div>

                <div className={styles.cardBody}>
                  <h3 className={styles.cardTitle}>{card.title}</h3>
                  <p className={styles.cardCopy}>{card.body}</p>
                  <CtaLink href={card.cta.href} tone="inline">
                    {card.cta.label}
                  </CtaLink>
                </div>
              </article>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
