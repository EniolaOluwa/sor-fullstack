import { BookOpen, Mail, Music2, Phone, Users } from "lucide-react";
import FaqList from "@/features/church-site/FaqList";
import PageCta from "@/features/church-site/PageCta";
import PageHero from "@/features/church-site/PageHero";
import Reveal from "@/features/church-site/Reveal";
import VisitDetailsCard from "@/features/church-site/VisitDetailsCard";
import type {
  PlanVisitPageContent,
  SiteSettings,
} from "@/lib/website/schema";
import common from "./subpage.module.css";
import styles from "./PlanVisitPage.module.css";

const STEP_ICONS = {
  welcome: Users,
  worship: Music2,
  word: BookOpen,
} as const;

type PlanVisitPageProps = {
  content: PlanVisitPageContent;
  contact: SiteSettings["contact"];
};

export default function PlanVisitPage({ content, contact }: PlanVisitPageProps) {
  const { hero, expect, details, faq, cta } = content;

  return (
    <main id="main-content">
      <PageHero content={hero} />

      <section
        className={`${common.section} ${common.sectionMist}`}
        aria-labelledby="expect-title"
      >
        <div className={common.container}>
          <Reveal>
            <div className={common.splitHead}>
              <div className={styles.expectHeading}>
                <p className={common.eyebrow}>{expect.eyebrow}</p>
                <h2
                  id="expect-title"
                  className={`${common.title} ${common.titleLarge} ${styles.expectTitle}`}
                >
                  <span className={styles.titleLine}>
                    {expect.titleLead}
                  </span>
                  <span className={`${styles.titleLine} ${common.titleTail}`}>
                    {expect.titleTail}
                  </span>
                </h2>
              </div>
              <p className={`${common.body} ${common.splitBody}`}>
                {expect.body}
              </p>
            </div>
          </Reveal>

          <Reveal>
            <ol className={styles.steps}>
              {expect.items.map((item, index) => {
                const Icon = STEP_ICONS[item.icon];
                return (
                  <li key={item.title} className={styles.step}>
                    <div className={styles.stepTop}>
                      <span className={styles.stepIcon} aria-hidden="true">
                        <Icon size={22} strokeWidth={2} />
                      </span>
                      <span className={styles.stepNumber} aria-hidden="true">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h3 className={styles.stepTitle}>{item.title}</h3>
                    <p className={styles.stepBody}>{item.body}</p>
                  </li>
                );
              })}
            </ol>
          </Reveal>
        </div>
      </section>

      <section className={common.section} aria-labelledby="plan-details-title">
        <div className={`${common.container} ${styles.detailsGrid}`}>
          <Reveal>
            <div className={styles.detailsCopy}>
              <p className={common.eyebrow}>{details.eyebrow}</p>
              <h2 id="plan-details-title" className={common.title}>
                <span className={common.titleLead}>{details.titleLead}</span>{" "}
                <span className={common.titleTail}>{details.titleTail}</span>
              </h2>
              <p className={common.body}>{details.body}</p>
            </div>
          </Reveal>

          <Reveal>
            <VisitDetailsCard contact={contact} detailsLabel={details.eyebrow} />
          </Reveal>
        </div>
      </section>

      <section
        className={`${common.section} ${common.sectionPale}`}
        aria-labelledby="faq-title"
      >
        <div className={`${common.container} ${styles.faqGrid}`}>
          <Reveal>
            <div className={styles.faqIntro}>
              <p className={common.eyebrow}>{faq.eyebrow}</p>
              <h2 id="faq-title" className={common.title}>
                <span className={common.titleLead}>{faq.titleLead}</span>{" "}
                <span className={common.titleTail}>{faq.titleTail}</span>
              </h2>
              <p className={common.body}>{faq.body}</p>

              <div className={styles.contactCard}>
                <span className={styles.contactIcon} aria-hidden="true">
                  <Mail size={18} strokeWidth={2} />
                </span>
                <div className={styles.contactText}>
                  <p className={styles.contactLabel}>{faq.contactPrompt}</p>
                  <p className={styles.contactValue}>
                    {contact.email.href ? (
                      <a
                        href={contact.email.href}
                        className={styles.contactLink}
                      >
                        {contact.email.label}
                      </a>
                    ) : (
                      <span data-placeholder="true">{contact.email.label}</span>
                    )}
                  </p>
                  <p className={styles.contactValue}>
                    <Phone
                      size={14}
                      strokeWidth={2}
                      aria-hidden="true"
                      className={styles.inlineIcon}
                    />
                    {contact.phone.href ? (
                      <a
                        href={contact.phone.href}
                        className={styles.contactLink}
                      >
                        {contact.phone.label}
                      </a>
                    ) : (
                      <span data-placeholder="true">
                        {contact.phone.label}
                      </span>
                    )}
                  </p>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal>
            <FaqList items={faq.items} />
          </Reveal>
        </div>
      </section>

      <PageCta content={cta} />
    </main>
  );
}
