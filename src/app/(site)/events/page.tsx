import type { Metadata } from "next";
import EventsPage from "@/features/church-site/pages/EventsPage";
import { buildPageMetadata, buildSubpageStructuredData } from "@/lib/church-metadata";
import { eventsPage } from "@/lib/church-pages";

export const metadata: Metadata = buildPageMetadata(eventsPage.meta);

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(buildSubpageStructuredData(eventsPage.meta)),
        }}
      />
      <EventsPage />
    </>
  );
}
