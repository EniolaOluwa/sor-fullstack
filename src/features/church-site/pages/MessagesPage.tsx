import Image from "next/image";
import { Check, Play } from "lucide-react";
import CtaLink from "@/features/church-site/CtaLink";
import PageCta from "@/features/church-site/PageCta";
import PageHero from "@/features/church-site/PageHero";
import Reveal from "@/features/church-site/Reveal";
import VideoFacade from "@/features/church-site/VideoFacade";
import type { HomeContent, MessagesPageContent } from "@/lib/website/schema";
import common from "./subpage.module.css";
import styles from "./MessagesPage.module.css";

type MessagesPageProps = {
  content: MessagesPageContent;
  video: HomeContent["message"]["video"];
};

export default function MessagesPage({ content, video }: MessagesPageProps) {
  const { hero, featured, archive, resources, cta } = content;

  return (
    <main id="main-content">
      <PageHero content={hero} />

      <section className={common.section} aria-labelledby="featured-title">
        <div className={`${common.container} ${styles.featuredGrid}`}>
          <Reveal>
            <div className={styles.copy}>
              <p className={common.eyebrow}>{featured.eyebrow}</p>
              <h2 id="featured-title" className={common.title}>
                <span className={common.titleLead}>{featured.titleLead}</span>{" "}
                <span className={common.titleTail}>{featured.titleTail}</span>
              </h2>
              <p className={common.body}>{featured.body}</p>

              <ul className={styles.points}>
                {featured.points.map((point) => (
                  <li key={point}>
                    <span className={styles.check} aria-hidden="true">
                      <Check size={14} strokeWidth={2.6} />
                    </span>
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          <Reveal>
            <div className={styles.playerWrap}>
              <VideoFacade
                videoId={video.youtubeId}
                eyebrow={featured.eyebrow}
                title={video.title}
                poster={video.poster.src}
                posterAlt={video.poster.alt}
                watchUrl={featured.watchUrl}
              />
            </div>
          </Reveal>
        </div>
      </section>

      {archive.items.length > 0 ? (
        <section
          className={`${common.section} ${common.sectionMist}`}
          aria-labelledby="archive-title"
        >
          <div className={common.container}>
            <Reveal>
              <div className={common.splitHead}>
                <div className={styles.sectionHeading}>
                  <p className={common.eyebrow}>{archive.eyebrow}</p>
                  <h2
                    id="archive-title"
                    className={`${common.title} ${common.titleLarge}`}
                  >
                    <span className={common.titleLead}>
                      {archive.titleLead}
                    </span>{" "}
                    <span className={common.titleTail}>
                      {archive.titleTail}
                    </span>
                  </h2>
                </div>
                <p className={`${common.body} ${common.splitBody}`}>
                  {archive.body}
                </p>
              </div>
            </Reveal>

            <Reveal>
              <ul className={styles.archiveGrid}>
                {archive.items.map((item) => (
                  <li key={item.title} className={styles.archiveItem}>
                    <article className={styles.messageCard}>
                      <div className={styles.messageMedia}>
                        <Image
                          src={item.image.src}
                          alt={item.image.alt}
                          fill
                          sizes="(max-width: 900px) 90vw, 30vw"
                          className={styles.messageImage}
                        />
                        <span className={styles.playBadge} aria-hidden="true">
                          <Play size={20} fill="currentColor" strokeWidth={0} />
                        </span>
                      </div>
                      <div className={styles.messageBody}>
                        <p className={styles.messageMeta}>
                          {item.date} · {item.speaker}
                        </p>
                        <h3 className={styles.messageTitle}>{item.title}</h3>
                        <CtaLink href={item.watchUrl} tone="inline">
                          Watch message
                        </CtaLink>
                      </div>
                    </article>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </section>
      ) : null}

      <section
        className={`${common.section} ${common.sectionPale}`}
        aria-labelledby="resources-title"
      >
        <div className={common.container}>
          <Reveal>
            <div className={common.splitHead}>
              <div className={styles.sectionHeading}>
                <p className={common.eyebrow}>{resources.eyebrow}</p>
                <h2
                  id="resources-title"
                  className={`${common.title} ${common.titleLarge} ${styles.resourcesTitle}`}
                >
                  <span className={common.titleLead}>
                    {resources.titleLead}
                  </span>{" "}
                  <span className={common.titleTail}>
                    {resources.titleTail}
                  </span>
                </h2>
              </div>
              <p className={`${common.body} ${common.splitBody}`}>
                {resources.body}
              </p>
            </div>
          </Reveal>

          <Reveal>
            <ul className={styles.resourceGrid}>
              {resources.items.map((link) => (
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
