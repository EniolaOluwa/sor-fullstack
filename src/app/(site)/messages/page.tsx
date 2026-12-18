import type { Metadata } from "next";
import MessagesPage from "@/features/church-site/pages/MessagesPage";
import { buildPageMetadata, buildSubpageStructuredData } from "@/lib/church-metadata";
import { messagesPage } from "@/lib/church-pages";

export const metadata: Metadata = buildPageMetadata(messagesPage.meta);

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(buildSubpageStructuredData(messagesPage.meta)),
        }}
      />
      <MessagesPage />
    </>
  );
}
