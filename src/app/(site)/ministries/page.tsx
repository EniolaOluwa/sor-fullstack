import type { Metadata } from "next";
import MinistriesPage from "@/features/church-site/pages/MinistriesPage";
import { buildPageMetadata, buildSubpageStructuredData } from "@/lib/church-metadata";
import { ministriesPage } from "@/lib/church-pages";

export const metadata: Metadata = buildPageMetadata(ministriesPage.meta);

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(buildSubpageStructuredData(ministriesPage.meta)),
        }}
      />
      <MinistriesPage />
    </>
  );
}
