import type { MetadataRoute } from "next";
import { publicAppUrl } from "@/lib/urls";

/** Public crawl map — the DLCF Lugbe Region landing page. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = publicAppUrl();

  return [
    {
      url: base,
      changeFrequency: "weekly",
      priority: 1,
    },
  ];
}
