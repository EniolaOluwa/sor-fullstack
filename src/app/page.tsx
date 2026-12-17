import type { Metadata } from "next";
import Image from "next/image";
import { instrumentSerif } from "@/features/testimony/fonts";
import {
  SITE_ALTERNATE_NAMES,
  SITE_DESCRIPTION,
  SITE_KEYWORDS,
  SITE_NAME,
  SOCIAL_LINKS,
  type SocialPlatform,
} from "@/lib/site";
import { publicAppUrl } from "@/lib/urls";
import styles from "./page.module.css";

const pageTitle = `${SITE_NAME} — Baze Church | Campus Church Abuja`;
const pageUrl = publicAppUrl();

export const metadata: Metadata = {
  title: pageTitle,
  description: SITE_DESCRIPTION,
  keywords: SITE_KEYWORDS,
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    locale: "en_NG",
    url: "/",
    siteName: SITE_NAME,
    title: pageTitle,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: "/dlcflogo.jpeg",
        width: 450,
        height: 444,
        alt: `${SITE_NAME} logo`,
      },
    ],
  },
  twitter: {
    card: "summary",
    title: pageTitle,
    description: SITE_DESCRIPTION,
    images: ["/dlcflogo.jpeg"],
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Church",
      "@id": `${pageUrl}/#organization`,
      name: SITE_NAME,
      alternateName: SITE_ALTERNATE_NAMES,
      url: pageUrl,
      logo: new URL("/dlcflogo.jpeg", pageUrl).toString(),
      image: new URL("/dlcflogo.jpeg", pageUrl).toString(),
      description: SITE_DESCRIPTION,
      sameAs: SOCIAL_LINKS.map(({ href }) => href),
      address: {
        "@type": "PostalAddress",
        addressLocality: "Lugbe",
        addressRegion: "Federal Capital Territory",
        addressCountry: "NG",
      },
      areaServed: {
        "@type": "Place",
        name: "Abuja, Nigeria",
      },
    },
    {
      "@type": "WebSite",
      "@id": `${pageUrl}/#website`,
      name: SITE_NAME,
      url: pageUrl,
      description: SITE_DESCRIPTION,
      inLanguage: "en-NG",
      publisher: { "@id": `${pageUrl}/#organization` },
    },
  ],
};

const SOCIAL_ICONS: Record<
  SocialPlatform,
  { viewBox: string; path: string }
> = {
  facebook: {
    viewBox: "0 0 320 512",
    path: "M279.14 288l14.22-92.66h-88.91v-60.13c0-25.35 12.42-50.06 52.24-50.06h40.42V6.26S260.43 0 225.36 0c-73.22 0-121.08 44.38-121.08 124.72v70.62H22.89V288h81.39v224h100.17V288z",
  },
  instagram: {
    viewBox: "0 0 24 24",
    path: "M12 0c-3.25 0-3.66.013-4.94.072-1.276.059-2.148.26-2.91.556-.788.306-1.456.715-2.122 1.381-.666.666-1.075 1.334-1.381 2.122-.296.762-.497 1.634-.556 2.91C.013 8.34 0 8.75 0 12s.013 3.66.072 4.94c.059 1.276.26 2.148.556 2.91.306.788.715 1.456 1.381 2.122.666.666 1.334 1.075 2.122 1.381.762.296 1.634.497 2.91.556 1.28.059 1.69.072 4.94.072s3.66-.013 4.94-.072c1.276-.059 2.148-.26 2.91-.556.788-.306 1.456-.715 2.122-1.381.666-.666 1.075-1.334 1.381-2.122.296-.762.497-1.634.556-2.91.059-1.28.072-1.69.072-4.94s-.013-3.66-.072-4.94c-.059-1.276-.26-2.148-.556-2.91-.306-.788-.715-1.456-1.381-2.122-.666-.666-1.334-1.075-2.122-1.381-.762-.296-1.634-.497-2.91-.556C15.66.013 15.25 0 12 0zm0 2.163c3.204 0 3.584.012 4.85.07 1.17.054 1.805.249 2.227.415.56.217.96.477 1.382.898.421.422.681.822.898 1.382.166.422.361 1.057.415 2.227.058 1.266.07 1.646.07 4.85s-.012 3.584-.07 4.85c-.054 1.17-.249 1.805-.415 2.227-.217.56-.477.96-.898 1.382-.422.421-.822.681-1.382.898-.422.166-1.057.361-2.227.415-1.266.058-1.646.07-4.85.07s-3.584-.012-4.85-.07c-1.17-.054-1.805-.249-2.227-.415-.56-.217-.96-.477-1.382-.898-.421-.422-.681-.822-.898-1.382-.166-.422-.361-1.057-.415-2.227-.058-1.266-.07-1.646-.07-4.85s.012-3.584.07-4.85c.054-1.17.249-1.805.415-2.227.217-.56.477-.96.898-1.382.422-.421.822-.681 1.382-.898.422-.166 1.057-.361 2.227-.415 1.266-.058 1.646-.07 4.85-.07zm0 3.678a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm7.846-10.405a1.441 1.441 0 0 1-2.882 0 1.441 1.441 0 0 1 2.882 0z",
  },
  x: {
    viewBox: "0 0 24 24",
    path: "M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z",
  },
};

const SPARKLE_PATH =
  "M0 -10 L2.8 -2.8 L10 0 L2.8 2.8 L0 10 L-2.8 2.8 L-10 0 L-2.8 -2.8 Z";

export default function Home() {
  return (
    <main
      className={`${styles.page} ${instrumentSerif.variable}`}
      data-surface="dlcf"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <div className={styles.sheet}>
        <section className={styles.content}>
          <Image
            src="/dlcflogo.jpeg"
            alt={`${SITE_NAME} logo`}
            width={450}
            height={444}
            priority
            className={styles.logo}
          />

          <p className={styles.kicker}>
            <span className={styles.kickerPart}>Campus Church Abuja ·</span>{" "}
            <span className={styles.kickerPart}>
              Home of Prayer Rain &amp; Push Sunday
            </span>
          </p>

          <h1 className={styles.title}>
            <span className={styles.titleBrand}>{SITE_NAME}</span>
            <span className={styles.titleSub}>
              Website <em>under construction</em>
            </span>
          </h1>

          <p className={styles.lead}>
            We are preparing something amazing and exciting for you. A new home
            for {SITE_NAME} — a campus church in Abuja, home of Prayer Rain and
            Push Sunday — is taking shape.
          </p>
        </section>

        <div className={styles.art} aria-hidden="true">
          <svg
            className={styles.artSvg}
            viewBox="0 0 560 480"
            role="presentation"
            focusable="false"
          >
            {/* Backdrop */}
            <circle cx="280" cy="244" r="204" className={styles.artGlow} />
            <circle cx="280" cy="244" r="224" className={styles.artRing} />
            <ellipse
              cx="280"
              cy="424"
              rx="252"
              ry="20"
              className={styles.artGround}
            />

            {/* Clouds */}
            <g className={styles.artCloud}>
              <rect x="414" y="52" width="78" height="18" rx="9" />
              <circle cx="438" cy="48" r="14" />
              <circle cx="468" cy="50" r="10" />
            </g>
            <g className={styles.artCloud}>
              <rect x="126" y="64" width="62" height="14" rx="7" />
              <circle cx="146" cy="61" r="11" />
              <circle cx="168" cy="62" r="8" />
            </g>

            {/* Floating musical notes */}
            <g className={styles.fillInk}>
              <ellipse
                cx="62"
                cy="132"
                rx="7.5"
                ry="5.5"
                transform="rotate(-18 62 132)"
              />
              <ellipse
                cx="86"
                cy="126"
                rx="7.5"
                ry="5.5"
                transform="rotate(-18 86 126)"
              />
              <rect x="67" y="98" width="3.5" height="34" rx="1.75" />
              <rect x="91" y="92" width="3.5" height="34" rx="1.75" />
              <path d="M67 98 L94.5 92 L94.5 103 L67 109 Z" />
            </g>
            <g className={styles.fillInkSoft}>
              <ellipse
                cx="354"
                cy="74"
                rx="6"
                ry="4.5"
                transform="rotate(-18 354 74)"
              />
              <rect x="358" y="46" width="3" height="28" rx="1.5" />
              <path d="M358 46 Q369 50 369 60 Q366 54 358 54 Z" />
            </g>

            {/* Sparkles */}
            <path
              d={SPARKLE_PATH}
              transform="translate(128 96) scale(0.85)"
              className={styles.fillInk}
            />
            <path
              d={SPARKLE_PATH}
              transform="translate(342 136) scale(1.05)"
              className={styles.fillInk}
            />
            <path
              d={SPARKLE_PATH}
              transform="translate(488 176) scale(0.7)"
              className={styles.fillInkSoft}
            />

            {/* Building under construction */}
            <g>
              <rect
                x="130"
                y="206"
                width="76"
                height="60"
                className={styles.fillWhite}
              />
              <rect
                x="130"
                y="280"
                width="76"
                height="58"
                className={styles.fillWhite}
              />
              <rect
                x="220"
                y="280"
                width="84"
                height="58"
                className={styles.fillWhite}
              />
              <rect
                x="130"
                y="352"
                width="76"
                height="50"
                className={styles.fillWhite}
              />
              <rect
                x="220"
                y="352"
                width="84"
                height="50"
                className={styles.fillWhite}
              />

              <g className={styles.windows}>
                <rect x="140" y="218" width="56" height="36" rx="3" />
                <rect x="140" y="290" width="56" height="36" rx="3" />
                <rect x="234" y="290" width="56" height="36" rx="3" />
                <rect x="140" y="360" width="56" height="32" rx="3" />
                <rect x="234" y="360" width="56" height="32" rx="3" />
              </g>
              <path
                d="M168 218v36M140 236h56 M168 290v36M140 308h56 M262 290v36M234 308h56 M168 360v32M140 376h56 M262 360v32M234 376h56"
                className={styles.strokeInk}
                strokeWidth={2.5}
                fill="none"
              />

              <g className={styles.fillInk}>
                <rect x="112" y="176" width="18" height="228" rx="2" />
                <rect x="304" y="176" width="18" height="228" rx="2" />
                <rect x="104" y="192" width="106" height="14" rx="2" />
                <rect x="104" y="266" width="226" height="14" rx="2" />
                <rect x="104" y="338" width="226" height="14" rx="2" />
                <rect x="96" y="402" width="242" height="12" rx="3" />
              </g>
              <rect
                x="206"
                y="176"
                width="14"
                height="228"
                rx="2"
                className={styles.fillInkSoft}
              />

              <path
                d="M118 176v-12M126 176v-9M312 176v-12M318 176v-9"
                className={styles.strokeInkSoft}
                strokeWidth={3}
                fill="none"
              />
            </g>

            {/* Scaffolding */}
            <g>
              <g
                className={styles.strokeInkSoft}
                strokeWidth={3}
                fill="none"
              >
                <line x1="72" y1="214" x2="72" y2="404" />
                <line x1="98" y1="214" x2="98" y2="404" />
                <line x1="68" y1="228" x2="104" y2="228" />
                <line x1="68" y1="288" x2="104" y2="288" />
                <line x1="68" y1="352" x2="104" y2="352" />
                <line x1="72" y1="228" x2="98" y2="288" />
                <line x1="98" y1="288" x2="72" y2="352" />
              </g>
              <g className={styles.fillInk}>
                <rect x="66" y="282" width="38" height="6" rx="2" />
                <rect x="66" y="346" width="38" height="6" rx="2" />
              </g>
            </g>

            {/* Worker with blueprint */}
            <g>
              <rect
                x="18"
                y="388"
                width="8"
                height="18"
                rx="3"
                className={styles.fillInk}
              />
              <rect
                x="32"
                y="388"
                width="8"
                height="18"
                rx="3"
                className={styles.fillInk}
              />
              <rect
                x="15"
                y="350"
                width="30"
                height="40"
                rx="9"
                className={styles.fillInkSoft}
              />
              <rect
                x="24"
                y="355"
                width="4"
                height="29"
                rx="2"
                className={styles.fillWhite}
              />
              <rect
                x="32"
                y="355"
                width="4"
                height="29"
                rx="2"
                className={styles.fillWhite}
              />
              <circle cx="30" cy="339" r="10" className={styles.fillRaised} />
              <path
                d="M20 336a10 10 0 0 1 20 0z"
                className={styles.fillInk}
              />
              <rect
                x="17"
                y="334"
                width="26"
                height="5"
                rx="2.5"
                className={styles.fillInk}
              />
              <rect
                x="42"
                y="358"
                width="20"
                height="14"
                rx="2"
                transform="rotate(-8 42 358)"
                className={styles.fillWhite}
              />
              <g
                className={styles.strokeInkSoft}
                strokeWidth={2}
                fill="none"
              >
                <line x1="46" y1="364" x2="58" y2="362" />
                <line x1="46" y1="368" x2="54" y2="367" />
              </g>
            </g>

            {/* Traffic cone */}
            <g>
              <rect
                x="344"
                y="398"
                width="36"
                height="8"
                rx="3"
                className={styles.fillInk}
              />
              <path d="M362 366 L349 400 H375 Z" className={styles.fillInkSoft} />
              <path
                d="M356.8 380 H367.2 L370.2 390 H353.8 Z"
                className={styles.fillWhite}
              />
            </g>

            {/* Tower crane */}
            <g>
              <rect
                x="408"
                y="112"
                width="24"
                height="288"
                rx="2"
                className={styles.fillInk}
              />
              <path
                d="M412 126 L428 148 L412 170 L428 192 L412 214 L428 236 L412 258 L428 280 L412 302 L428 324 L412 346 L428 368 L412 390"
                className={styles.strokeRaised}
                strokeWidth={2.5}
                fill="none"
              />
              <rect
                x="392"
                y="394"
                width="56"
                height="12"
                rx="3"
                className={styles.fillInkSoft}
              />
              <rect
                x="398"
                y="100"
                width="44"
                height="12"
                rx="3"
                className={styles.fillInk}
              />
              <rect
                x="438"
                y="64"
                width="34"
                height="28"
                rx="4"
                className={styles.fillInkSoft}
              />
              <rect
                x="444"
                y="70"
                width="21"
                height="14"
                rx="2"
                className={styles.fillRaised}
              />
              <rect
                x="226"
                y="94"
                width="286"
                height="12"
                rx="3"
                className={styles.fillInk}
              />
              <path
                d="M232 100 H504"
                className={styles.strokeRaised}
                strokeWidth={2}
                fill="none"
              />
              <rect
                x="480"
                y="106"
                width="32"
                height="30"
                rx="3"
                className={styles.fillInkSoft}
              />
              <rect
                x="486"
                y="112"
                width="20"
                height="18"
                rx="2"
                className={styles.fillWhite}
              />
              <path d="M408 94 L420 58 L432 94 Z" className={styles.fillInk} />
              <path
                d="M420 62 L228 96 M420 62 L508 96"
                className={styles.strokeInkSoft}
                strokeWidth={2}
                fill="none"
              />
              <circle cx="420" cy="56" r="4" className={styles.fillInk} />
              <rect
                x="256"
                y="106"
                width="24"
                height="8"
                rx="2"
                className={styles.fillInkSoft}
              />
              <line
                x1="268"
                y1="114"
                x2="268"
                y2="140"
                className={styles.strokeInk}
                strokeWidth={2.5}
              />
              <path
                d="M268 140 L224 158 M268 140 L310 158"
                className={styles.strokeInkSoft}
                strokeWidth={2.5}
                fill="none"
              />
              <circle cx="268" cy="140" r="4" className={styles.fillInk} />
              <rect
                x="214"
                y="156"
                width="106"
                height="16"
                rx="3"
                className={styles.fillInk}
              />
              <rect
                x="220"
                y="159"
                width="94"
                height="4"
                rx="2"
                className={styles.fillRaised}
              />
            </g>
          </svg>
        </div>

        <footer className={styles.footer}>
          <p className={styles.aliases}>
            Baze Church · DLCF Lugbe · DLCF Abuja
          </p>

          <div className={styles.socialBlock}>
            <p className={styles.socialLabel}>Follow us for updates</p>
            <ul className={styles.socialLinks}>
              {SOCIAL_LINKS.map((link) => {
                const icon = SOCIAL_ICONS[link.platform];
                return (
                  <li key={link.platform}>
                    <a
                      href={link.href}
                      className={styles.socialLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${SITE_NAME} on ${link.label}`}
                      title={link.label}
                    >
                      <svg
                        viewBox={icon.viewBox}
                        className={styles.socialIcon}
                        aria-hidden="true"
                        focusable="false"
                      >
                        <path d={icon.path} fill="currentColor" />
                      </svg>
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </footer>
      </div>
    </main>
  );
}
