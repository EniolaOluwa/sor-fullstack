import type { Metadata } from "next";
import EventsPage from "@/features/church-site/pages/EventsPage";
import {
  buildPageMetadata,
  buildSubpageStructuredData,
} from "@/lib/church-metadata";
import { PAGE_ROUTES } from "@/lib/website/registry";
import {
  getSiteSettings,
  getWebsiteDoc,
} from "@/server/services/website-content";

const ROUTE = PAGE_ROUTES.events;
const KEY = "events" as const;

export async function generateMetadata(): Promise<Metadata> {
  const [doc, settings] = await Promise.all([
    getWebsiteDoc(KEY),
    getSiteSettings(),
  ]);
  return buildPageMetadata({
    title: doc.meta.title,
    description: doc.meta.description,
    path: ROUTE.path,
    contentReady: settings.contentReady,
  });
}

export default async function Page() {
  const [doc, settings] = await Promise.all([
    getWebsiteDoc(KEY),
    getSiteSettings(),
  ]);
  const structuredData = buildSubpageStructuredData({
    ...doc.meta,
    path: ROUTE.path,
    crumb: ROUTE.crumb,
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <EventsPage content={doc} contact={settings.contact} />
    </>
  );
}
