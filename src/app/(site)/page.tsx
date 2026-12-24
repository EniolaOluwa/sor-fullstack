import type { Metadata } from "next";
import EventsSection from "@/features/church-site/EventsSection";
import Hero from "@/features/church-site/Hero";
import InvitationSection from "@/features/church-site/InvitationSection";
import MessageSection from "@/features/church-site/MessageSection";
import MinistriesSection from "@/features/church-site/MinistriesSection";
import NewsletterSection from "@/features/church-site/NewsletterSection";
import Ticker from "@/features/church-site/Ticker";
import VisitSection from "@/features/church-site/VisitSection";
import {
  buildHomeStructuredData,
  buildPageMetadata,
} from "@/lib/church-metadata";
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
  /**
   * Structured data carries only verified facts. Street address, phone and
   * email are omitted until real values replace placeholders in Site settings.
   */
  const structuredData = buildHomeStructuredData(settings, {
    video: home.message.video,
    description: home.message.body,
  });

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
