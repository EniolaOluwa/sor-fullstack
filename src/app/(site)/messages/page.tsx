import type { Metadata } from "next";
import MessagesPage from "@/features/church-site/pages/MessagesPage";
import {
  buildPageMetadata,
  buildSubpageStructuredData,
} from "@/lib/church-metadata";
import { PAGE_ROUTES } from "@/lib/website/registry";
import {
  getSiteSettings,
  getWebsiteDoc,
} from "@/server/services/website-content";

const ROUTE = PAGE_ROUTES.messages;
const KEY = "messages" as const;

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
  const [doc, home] = await Promise.all([
    getWebsiteDoc(KEY),
    getWebsiteDoc("home"),
  ]);
  const structuredData = buildSubpageStructuredData(
    {
      ...doc.meta,
      path: ROUTE.path,
      crumb: ROUTE.crumb,
    },
    {
      video: {
        youtubeId: home.message.video.youtubeId,
        title: home.message.video.title,
        description: doc.featured.body,
        posterUrl: home.message.video.poster.src,
      },
    },
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <MessagesPage content={doc} video={home.message.video} />
    </>
  );
}
