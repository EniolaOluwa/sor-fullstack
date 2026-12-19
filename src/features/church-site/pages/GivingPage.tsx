import {
  Church,
  Globe,
  Landmark,
  Mail,
  Phone,
  Quote,
} from "lucide-react";
import CtaLink from "@/features/church-site/CtaLink";
import PageCta from "@/features/church-site/PageCta";
import PageHero from "@/features/church-site/PageHero";
import Reveal from "@/features/church-site/Reveal";
import { isPlaceholder } from "@/lib/website/placeholders";
import type {
  GivingPageContent,
  SiteSettings,
} from "@/lib/website/schema";
import common from "./subpage.module.css";
import styles from "./GivingPage.module.css";

type GivingPageProps = {
  content: GivingPageContent;
  contact: SiteSettings["contact"];
};

export default function GivingPage({ content, contact }: GivingPageProps) {
  const { hero, ways, why, help, cta } = content;

  return (
    <main id="main-content">
      <PageHero content={hero} />

      <section
        className={`${common.section} ${common.sectionMist}`}
        aria-labelledby="ways-title"
      >
        <div className={common.container}>
          <Reveal>
            <div className={common.splitHead}>
              <div className={styles.heading}>
                <p className={common.eyebrow}>{ways.eyebrow}</p>
                <h2
                  id="ways-title"
                  className={`${common.title} ${common.titleLarge}`}
                >
                  <span className={common.titleLead}>{ways.titleLead}</span>{" "}
                  <span className={common.titleTail}>{ways.titleTail}</span>
                </h2>
              </div>
              <p className={`${common.body} ${common.splitBody}`}>
                {ways.body}
              </p>
            </div>
          </Reveal>

          <Reveal>
            <div className={styles.waysGrid}>
              <article className={styles.card}>
                <div className={styles.cardTop}>
                  <span className={styles.cardIcon} aria-hidden="true">
                    <Globe size={22} strokeWidth={2} />
                  </span>
                  <span className={styles.cardTag}>{ways.online.tag}</span>
                </div>
                <h3 className={styles.cardTitle}>{ways.online.title}</h3>
                <p className={styles.cardCopy}>{ways.online.body}</p>
                <CtaLink href={ways.online.cta.href}>
                  {ways.online.cta.label}
                </CtaLink>
              </article>

              <article className={styles.card}>
                <div className={styles.cardTop}>
                  <span className={styles.cardIcon} aria-hidden="true">
                    <Landmark size={22} strokeWidth={2} />
                  </span>
                  <span className={styles.cardTag}>{ways.bank.tag}</span>
                </div>
                <h3 className={styles.cardTitle}>{ways.bank.title}</h3>
                <p className={styles.cardCopy}>{ways.bank.body}</p>
                <dl className={styles.bankList}>
                  {ways.bank.details.map((detail) => (
                    <div key={detail.label} className={styles.bankRow}>
                      <dt className={styles.bankLabel}>{detail.label}</dt>
                      <dd
                        className={styles.bankValue}
                        data-placeholder={
                          isPlaceholder(detail.value) ? "true" : undefined
                        }
                      >
                        {detail.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </article>

              <article className={styles.card}>
                <div className={styles.cardTop}>
                  <span className={styles.cardIcon} aria-hidden="true">
                    <Church size={22} strokeWidth={2} />
                  </span>
                  <span className={styles.cardTag}>{ways.inPerson.tag}</span>
                </div>
                <h3 className={styles.cardTitle}>{ways.inPerson.title}</h3>
                <p className={styles.cardCopy}>{ways.inPerson.body}</p>
                <CtaLink href={ways.inPerson.cta.href} tone="inline">
                  {ways.inPerson.cta.label}
                </CtaLink>
              </article>
            </div>
          </Reveal>
        </div>
      </section>

      <section className={common.section} aria-labelledby="why-title">
        <div className={`${common.container} ${styles.whyGrid}`}>
          <Reveal>
            <div className={styles.whyCopy}>
              <p className={common.eyebrow}>{why.eyebrow}</p>
              <h2
                id="why-title"
                className={`${common.title} ${common.titleLarge}`}
              >
                <span className={common.titleLead}>{why.titleLead}</span>{" "}
                <span className={common.titleTail}>{why.titleTail}</span>
              </h2>
              {why.paragraphs.map((paragraph) => (
                <p key={paragraph} className={common.body}>
                  {paragraph}
                </p>
              ))}
            </div>
          </Reveal>

          <Reveal>
            <figure className={styles.quoteCard}>
              <Quote
                size={32}
                strokeWidth={1.6}
                aria-hidden="true"
                className={styles.quoteIcon}
              />
              <blockquote className={styles.quoteText}>
                {why.quote.text}
              </blockquote>
              <figcaption className={styles.quoteRef}>
                {why.quote.reference}
              </figcaption>
            </figure>
          </Reveal>
        </div>
      </section>

      <section
        className={`${common.section} ${common.sectionPale}`}
        aria-labelledby="giving-help-title"
      >
        <div className={common.container}>
          <Reveal>
            <div className={styles.helpCard}>
              <div className={styles.helpCopy}>
                <p className={common.eyebrow}>{help.eyebrow}</p>
                <h2 id="giving-help-title" className={common.title}>
                  <span className={common.titleLead}>{help.titleLead}</span>{" "}
                  <span className={common.titleTail}>{help.titleTail}</span>
                </h2>
                <p className={common.body}>{help.body}</p>
              </div>

              <div className={styles.helpContacts}>
                <div className={styles.contactItem}>
                  <span className={styles.contactIcon} aria-hidden="true">
                    <Mail size={18} strokeWidth={2} />
                  </span>
                  <div className={styles.contactText}>
                    <p className={styles.contactLabel}>Email</p>
                    <p className={styles.contactValue}>
                      {contact.email.href ? (
                        <a
                          href={contact.email.href}
                          className={styles.contactLink}
                        >
                          {contact.email.label}
                        </a>
                      ) : (
                        <span data-placeholder="true">
                          {contact.email.label}
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                <div className={styles.contactItem}>
                  <span className={styles.contactIcon} aria-hidden="true">
                    <Phone size={18} strokeWidth={2} />
                  </span>
                  <div className={styles.contactText}>
                    <p className={styles.contactLabel}>Phone</p>
                    <p className={styles.contactValue}>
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
            </div>
          </Reveal>
        </div>
      </section>

      <PageCta content={cta} />
    </main>
  );
}
