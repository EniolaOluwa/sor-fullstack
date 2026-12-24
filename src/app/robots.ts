import type { MetadataRoute } from "next";
import { publicAppUrl } from "@/lib/urls";

/** Public crawl rules — admin surfaces and APIs stay out of search. */
export default function robots(): MetadataRoute.Robots {
  const base = publicAppUrl();

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/gatekeeper", "/testimony/admin", "/api"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}