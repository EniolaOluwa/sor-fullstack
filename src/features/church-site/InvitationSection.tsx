import Image from "next/image";
import type { HomeContent } from "@/lib/website/schema";
import CtaLink from "./CtaLink";
import Reveal from "./Reveal";
import styles from "./InvitationSection.module.css";

type InvitationSectionProps = {
  invitation: HomeContent["invitation"];
};

export default function InvitationSection({
  invitation,
}: InvitationSectionProps) {
  return (
    <section
      id="about"
      className={styles.section}
      aria-labelledby="about-title"
    >
      <div className={styles.container}>
        <Reveal>
          <div className={styles.grid}>
            <div className={styles.collage}>
              <figure className={styles.mainFigure}>
                <Image
                  src={invitation.mainImage.src}
                  alt={invitation.mainImage.alt}
                  fill
                  sizes="(max-width: 1023px) 80vw, 38vw"
                  className={styles.image}
                  style={{ objectPosition: "50% 34%" }}
                />
              </figure>

              <figure className={styles.communityFigure}>
                <Image
                  src={invitation.communityImage.src}
                  alt={invitation.communityImage.alt}
                  fill
                  sizes="(max-width: 1023px) 44vw, 22vw"
                  className={styles.image}
                  style={{ objectPosition: "50% 40%" }}
                />
              </figure>

              <p className={styles.badge}>{invitation.badge}</p>
            </div>

            <div className={styles.copy}>
              <p className={styles.eyebrow}>{invitation.eyebrow}</p>

              <h2 id="about-title" className={styles.title}>
                <span className={styles.titleLead}>{invitation.title}</span>{" "}
                <span className={styles.titleTail}>
                  {invitation.titleTail}
                </span>
              </h2>

              {invitation.paragraphs.map((paragraph) => (
                <p key={paragraph} className={styles.paragraph}>
                  {paragraph}
                </p>
              ))}

              <div className={styles.signature}>
                <p className={styles.signatureLead}>
                  {invitation.signatureLead}
                </p>
                <p className={styles.signatureName}>
                  {invitation.signatureName}
                </p>
              </div>

              <CtaLink href={invitation.cta.href}>
                {invitation.cta.label}
              </CtaLink>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
