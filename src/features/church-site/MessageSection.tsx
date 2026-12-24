import type { HomeContent } from "@/lib/website/schema";
import CtaLink from "./CtaLink";
import Reveal from "./Reveal";
import VideoFacade from "./VideoFacade";
import styles from "./MessageSection.module.css";

type MessageSectionProps = {
  message: HomeContent["message"];
};

export default function MessageSection({ message }: MessageSectionProps) {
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
                poster={message.video.poster.src}
                posterAlt={message.video.poster.alt}
                watchUrl={message.video.watchUrl}
              />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
