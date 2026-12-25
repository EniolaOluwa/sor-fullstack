import type { Metadata } from "next";
import PhotoBoothPage from "@/features/church-site/pages/PhotoBoothPage";
import {
  buildPageMetadata,
  buildSubpageStructuredData,
} from "@/lib/church-metadata";
import {
  PHOTO_BOOTH_META,
  PHOTO_BOOTH_PATH,
} from "@/lib/retreat-photos";
import { getSiteSettings } from "@/server/services/website-content";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();

  return buildPageMetadata({
    title: PHOTO_BOOTH_META.title,
    description: PHOTO_BOOTH_META.description,
    path: PHOTO_BOOTH_PATH,
    contentReady: settings.contentReady,
  });
}

export default function Page() {
  const structuredData = buildSubpageStructuredData({
    ...PHOTO_BOOTH_META,
    path: PHOTO_BOOTH_PATH,
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <PhotoBoothPage />
    </>
  );
}
