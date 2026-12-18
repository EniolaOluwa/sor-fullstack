import type { Metadata } from "next";
import EventsSection from "@/features/church-site/EventsSection";
import Hero from "@/features/church-site/Hero";
import InvitationSection from "@/features/church-site/InvitationSection";
import MessageSection from "@/features/church-site/MessageSection";
import MinistriesSection from "@/features/church-site/MinistriesSection";
import NewsletterSection from "@/features/church-site/NewsletterSection";
import Ticker from "@/features/church-site/Ticker";
import VisitSection from "@/features/church-site/VisitSection";
import { churchSite } from "@/lib/church-site";
import { buildPageMetadata } from "@/lib/church-metadata";
import {
  SITE_ALTERNATE_NAMES,
  SITE_DESCRIPTION,
  SITE_NAME,
  SOCIAL_LINKS,
} from "@/lib/site";
import { publicAppUrl } from "@/lib/urls";
import styles from "./page.module.css";

const pageTitle = `${SITE_NAME} — Baze Church | Campus Church Abuja`;
const pageUrl = publicAppUrl();

export const metadata: Metadata = buildPageMetadata({
  title: pageTitle,
  description: SITE_DESCRIPTION,
  path: "/",
});

/**
 * Structured data intentionally carries only verified facts. Street address,
 * service times, phone and email are omitted until the content file is filled
 * in and `contentReady` is turned on.
 */
const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Church",
      "@id": `${pageUrl}/#organization`,
      name: SITE_NAME,
      alternateName: SITE_ALTERNATE_NAMES,
      url: pageUrl,
      logo: new URL(churchSite.brand.logo, pageUrl).toString(),
      image: new URL(churchSite.brand.logo, pageUrl).toString(),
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

export default function HomePage() {
  return (
    <main id="main-content" className={styles.main}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <Hero />
      <Ticker />
      <VisitSection />
      <MessageSection />
      <InvitationSection />
      <EventsSection />
      <MinistriesSection />
      <NewsletterSection />
    </main>
  );
}
