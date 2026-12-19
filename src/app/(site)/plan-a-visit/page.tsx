import type { Metadata } from "next";
import PlanVisitPage from "@/features/church-site/pages/PlanVisitPage";
import {
  buildPageMetadata,
  buildSubpageStructuredData,
} from "@/lib/church-metadata";
import { PAGE_ROUTES } from "@/lib/website/registry";
import {
  getSiteSettings,
  getWebsiteDoc,
} from "@/server/services/website-content";

const ROUTE = PAGE_ROUTES["plan-a-visit"];
const KEY = "plan-a-visit" as const;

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
  const structuredData = buildSubpageStructuredData(
    {
      ...doc.meta,
      path: ROUTE.path,
      crumb: ROUTE.crumb,
    },
    { faq: doc.faq.items },
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <PlanVisitPage content={doc} contact={settings.contact} />
    </>
  );
}
