import type { Metadata } from "next";
import AboutPage from "@/features/church-site/pages/AboutPage";
import { buildPageMetadata, buildSubpageStructuredData } from "@/lib/church-metadata";
import { aboutPage } from "@/lib/church-pages";

export const metadata: Metadata = buildPageMetadata(aboutPage.meta);

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(buildSubpageStructuredData(aboutPage.meta)),
        }}
      />
      <AboutPage />
    </>
  );
}
