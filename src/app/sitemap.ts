import type { MetadataRoute } from "next";
import { publicAppUrl } from "@/lib/urls";
import { getWebsiteLastModified } from "@/server/services/website-content";

const ROUTES: {
  path: string;
  changeFrequency: "weekly" | "monthly";
  priority: number;
}[] = [
  { path: "", changeFrequency: "weekly", priority: 1 },
  { path: "/plan-a-visit", changeFrequency: "monthly", priority: 0.9 },
  { path: "/about", changeFrequency: "monthly", priority: 0.8 },
  { path: "/ministries", changeFrequency: "monthly", priority: 0.8 },
  { path: "/messages", changeFrequency: "weekly", priority: 0.8 },
  { path: "/events", changeFrequency: "weekly", priority: 0.7 },
  { path: "/giving", changeFrequency: "monthly", priority: 0.6 },
];

/** Public crawl map — DLCF Lugbe Region homepage and subpages. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = publicAppUrl();
  const lastModified = await getWebsiteLastModified();

  const hasTimestamp = lastModified.getTime() > 0;

  return ROUTES.map(({ path, changeFrequency, priority }) => ({
    url: `${base}${path || "/"}`,
    ...(hasTimestamp ? { lastModified } : {}),
    changeFrequency,
    priority,
  }));
}
