import type { Metadata } from "next";
import PlanVisitPage from "@/features/church-site/pages/PlanVisitPage";
import { buildPageMetadata, buildSubpageStructuredData } from "@/lib/church-metadata";
import { planVisitPage } from "@/lib/church-pages";

export const metadata: Metadata = buildPageMetadata(planVisitPage.meta);

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(buildSubpageStructuredData(planVisitPage.meta)),
        }}
      />
      <PlanVisitPage />
    </>
  );
}
