import type { Metadata } from "next";
import { connection } from "next/server";
import MediaLibrary from "@/features/cms/MediaLibrary";
import { listWebsiteMedia } from "@/server/services/website-media";

export const metadata: Metadata = {
  title: "Media library",
};

export const instant = false;

export default async function CmsMediaPage() {
  await connection();
  const media = await listWebsiteMedia();
  return <MediaLibrary initialMedia={media} />;
}
