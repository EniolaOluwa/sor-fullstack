import { churchSite } from "@/lib/church-site";
import CtaLink from "./CtaLink";
import Reveal from "./Reveal";
import VideoFacade from "./VideoFacade";
import styles from "./MessageSection.module.css";

const { message } = churchSite;

export default function MessageSection() {
  return (
    <section
      id="messages"
      className={styles.section}
      aria-labelledby="messages-title"
    >
      <div className={styles.container}>
        <Reveal>
          <div className={styles.grid}>
            <div className={styles.copy}>
              <p className={styles.eyebrow}>{message.eyebrow}</p>
              <h2 id="messages-title" className={styles.title}>
                {message.title}
              </h2>
              <p className={styles.body}>{message.body}</p>
              <CtaLink href={message.cta.href} tone="solid">
                {message.cta.label}
              </CtaLink>
            </div>

            <div className={styles.media}>
              <VideoFacade
                videoId={message.video.youtubeId}
                eyebrow={message.video.eyebrow}
                title={message.video.title}
                poster={message.video.poster}
                posterAlt={message.video.posterAlt}
                watchUrl={message.video.watchUrl}
              />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
