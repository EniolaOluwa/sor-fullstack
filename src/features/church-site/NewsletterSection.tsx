import { churchSite } from "@/lib/church-site";
import NewsletterForm from "./NewsletterForm";
import Reveal from "./Reveal";
import styles from "./NewsletterSection.module.css";

const { newsletter } = churchSite;

export default function NewsletterSection() {
  return (
    <section
      id="newsletter"
      className={styles.section}
      aria-labelledby="newsletter-title"
    >
      <div className={styles.container}>
        <Reveal>
          <div className={styles.panel}>
            <div className={styles.ring} aria-hidden="true" />

            <div className={styles.copy}>
              <p className={styles.eyebrow}>{newsletter.eyebrow}</p>
              <h2 id="newsletter-title" className={styles.title}>
                {newsletter.title}
              </h2>
              <p className={styles.body}>{newsletter.body}</p>
            </div>

            <div className={styles.formWrap}>
              <NewsletterForm />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
