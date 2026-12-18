import Image from "next/image";
import { churchSite } from "@/lib/church-site";
import Reveal from "./Reveal";
import VisitDetailsCard from "./VisitDetailsCard";
import styles from "./VisitSection.module.css";

const { visit } = churchSite;

const highlightIndex = visit.title.indexOf(visit.highlight);
const titleBefore =
  highlightIndex >= 0 ? visit.title.slice(0, highlightIndex) : visit.title;
const titleAfter =
  highlightIndex >= 0
    ? visit.title.slice(highlightIndex + visit.highlight.length)
    : "";

export default function VisitSection() {
  return (
    <section id="visit" className={styles.section} aria-labelledby="visit-title">
      <div className={styles.container}>
        <Reveal>
          <div className={styles.intro}>
            <div className={styles.headingColumn}>
              <p className={styles.eyebrow}>{visit.eyebrow}</p>
              <h2 id="visit-title" className={styles.title}>
                {titleBefore}
                {highlightIndex >= 0 ? (
                  <span className={styles.highlight}>{visit.highlight}</span>
                ) : null}
                {titleAfter}
              </h2>
            </div>

            <div className={styles.infoColumn}>
              <p className={styles.body}>{visit.body}</p>
              <VisitDetailsCard />
            </div>
          </div>
        </Reveal>

        <Reveal>
          <div className={styles.gallery}>
            {visit.gallery.map((image, index) => (
              <figure key={image.src} className={styles.figure}>
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  sizes="(max-width: 640px) 92vw, (max-width: 960px) 33vw, 30vw"
                  className={styles.image}
                  style={{
                    objectPosition:
                      index === 1
                        ? "50% 28%"
                        : index === 2
                          ? "50% 35%"
                          : "50% 50%",
                  }}
                />
              </figure>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
