import Image from "next/image";
import { ArrowDown } from "lucide-react";
import PhotoBoothDays from "@/features/church-site/PhotoBoothDays";
import {
  PHOTO_ALBUM_COUNT,
  PHOTO_BOOTH_HERO,
  PHOTO_DAY_COUNT,
  PHOTO_REMOVAL_CONTACT,
} from "@/lib/retreat-photos";
import { SITE_LOGO_PATH } from "@/lib/website/nav";
import styles from "./PhotoBoothPage.module.css";

/**
 * Standalone, social-style profile page for the December Retreat photo albums.
 * No website header or footer is mounted so it works while the main site is
 * still held behind the launch switch.
 */
export default function PhotoBoothPage() {
  return (
    <main id="main-content" className={styles.page}>
      <div className={styles.frame}>
        <header className={styles.topBar}>
          <div className={styles.brand}>
            <span className={styles.brandMark}>
              <Image
                src={SITE_LOGO_PATH}
                alt=""
                width={48}
                height={48}
                priority
                className={styles.brandLogo}
              />
            </span>
            <span className={styles.brandWord}>
              <span className={styles.brandLead}>DLCF</span>
              <span className={styles.brandTail}>Lugbe</span>
            </span>
          </div>

          <span className={styles.chip} aria-label="December Retreat">
            <span className={styles.chipDot} aria-hidden="true" />
            <span className={styles.chipFull} aria-hidden="true">
              December Retreat
            </span>
            <span className={styles.chipShort} aria-hidden="true">
              Retreat
            </span>
          </span>
        </header>

        <section
          className={styles.hero}
          aria-labelledby="photo-booth-title"
        >
          <div className={styles.heroGlow} aria-hidden="true" />
          <div className={styles.heroRing} aria-hidden="true" />

          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}>
              <span className={styles.eyebrowDot} aria-hidden="true" />
              {PHOTO_BOOTH_HERO.eyebrow}
            </p>
            <h1 id="photo-booth-title" className={styles.title}>
              <span className={styles.titleLead}>
                {PHOTO_BOOTH_HERO.titleLead}
              </span>
              <span className={styles.titleTail}>
                {PHOTO_BOOTH_HERO.titleTail}
              </span>
            </h1>
            <p className={styles.body}>{PHOTO_BOOTH_HERO.body}</p>

            <div className={styles.heroActions}>
              <ul
                className={styles.stats}
                aria-label={`${PHOTO_DAY_COUNT} days, ${PHOTO_ALBUM_COUNT} albums`}
              >
                <li className={styles.stat}>
                  <span className={styles.statValue}>{PHOTO_DAY_COUNT}</span>
                  <span className={styles.statLabel}>Days</span>
                </li>
                <li className={styles.stat}>
                  <span className={styles.statValue}>{PHOTO_ALBUM_COUNT}</span>
                  <span className={styles.statLabel}>Albums</span>
                </li>
              </ul>
              <a
                href="#albums"
                className={styles.scrollCue}
                aria-label="Browse albums below"
              >
                <ArrowDown size={18} strokeWidth={2.2} aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>

        <div id="albums" className={styles.content}>
          <PhotoBoothDays />

          <div className={styles.endNote}>
            <p className={styles.removal}>
              Want a picture of you removed? Contact{" "}
              <a
                href={PHOTO_REMOVAL_CONTACT.whatsappHref}
                className={styles.whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Contact ${PHOTO_REMOVAL_CONTACT.displayNumber} on WhatsApp (opens in a new tab)`}
              >
                {PHOTO_REMOVAL_CONTACT.displayNumber}
              </a>{" "}
              on WhatsApp or speak to any member of the photography team.
            </p>
            <p className={styles.colophon}>
              DLCF Lugbe Region · December Retreat
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
