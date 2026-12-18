import type { Metadata } from "next";
import GivingPage from "@/features/church-site/pages/GivingPage";
import { buildPageMetadata, buildSubpageStructuredData } from "@/lib/church-metadata";
import { givingPage } from "@/lib/church-pages";

export const metadata: Metadata = buildPageMetadata(givingPage.meta);

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(buildSubpageStructuredData(givingPage.meta)),
        }}
      />
      <GivingPage />
    </>
  );
}
