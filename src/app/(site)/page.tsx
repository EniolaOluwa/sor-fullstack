import type { Metadata } from "next";
import EventsSection from "@/features/church-site/EventsSection";
import Hero from "@/features/church-site/Hero";
import InvitationSection from "@/features/church-site/InvitationSection";
import MessageSection from "@/features/church-site/MessageSection";
import MinistriesSection from "@/features/church-site/MinistriesSection";
import NewsletterSection from "@/features/church-site/NewsletterSection";
import Ticker from "@/features/church-site/Ticker";
import VisitSection from "@/features/church-site/VisitSection";
import { buildPageMetadata } from "@/lib/church-metadata";
import { SITE_ALTERNATE_NAMES } from "@/lib/site";
import { publicAppUrl } from "@/lib/urls";
import { SITE_LOGO_PATH } from "@/lib/website/nav";
import {
  getSiteSettings,
  getWebsiteDoc,
} from "@/server/services/website-content";
import styles from "./page.module.css";

export async function generateMetadata(): Promise<Metadata> {
  const [home, settings] = await Promise.all([
    getWebsiteDoc("home"),
    getSiteSettings(),
  ]);

  return buildPageMetadata({
    title: home.meta.title,
    description: home.meta.description,
    path: "/",
    contentReady: settings.contentReady,
  });
}

export default async function HomePage() {
  const [home, settings] = await Promise.all([
    getWebsiteDoc("home"),
    getSiteSettings(),
  ]);
  const pageUrl = publicAppUrl();

  /**
   * Structured data intentionally carries only verified facts. Street address,
   * service times, phone and email are omitted until the content is filled in
   * and `contentReady` is turned on.
   */
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Church",
        "@id": `${pageUrl}/#organization`,
        name: settings.brand.name,
        alternateName: SITE_ALTERNATE_NAMES,
        url: pageUrl,
        logo: new URL(SITE_LOGO_PATH, pageUrl).toString(),
        image: new URL(SITE_LOGO_PATH, pageUrl).toString(),
        description: settings.brand.description,
        sameAs: settings.footer.socials.map(({ href }) => href),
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
        name: settings.brand.name,
        url: pageUrl,
        description: settings.brand.description,
        inLanguage: "en-NG",
        publisher: { "@id": `${pageUrl}/#organization` },
      },
    ],
  };

  return (
    <main id="main-content" className={styles.main}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <Hero hero={home.hero} />
      <Ticker phrase={home.ticker.phrase} />
      <VisitSection visit={home.visit} contact={settings.contact} />
      <MessageSection message={home.message} />
      <InvitationSection invitation={home.invitation} />
      <EventsSection events={home.events} />
      <MinistriesSection ministries={home.ministries} />
      <NewsletterSection newsletter={settings.newsletter} />
    </main>
  );
}
