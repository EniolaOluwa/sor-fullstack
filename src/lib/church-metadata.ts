import type { Metadata } from "next";
import { SITE_KEYWORDS, SITE_NAME } from "./site";
import { publicAppUrl } from "./urls";
import { SITE_LOGO_PATH } from "./website/nav";

/**
 * Shared metadata builders for the DLCF Lugbe public website.
 *
 * Every page gets the same Open Graph defaults, canonical URL and — crucially —
 * the CMS `contentReady` indexing guard, so no page can accidentally become
 * indexable while bracketed placeholders are still on the site.
 */

type PageMetadataInput = {
  title: string;
  description: string;
  path: string;
  contentReady: boolean;
  keywords?: string[];
};

export function buildPageMetadata({
  title,
  description,
  path,
  contentReady,
  keywords = SITE_KEYWORDS,
}: PageMetadataInput): Metadata {
  const image = {
    url: SITE_LOGO_PATH,
    width: 450,
    height: 444,
    alt: `${SITE_NAME} logo`,
  };

  return {
    title,
    description,
    keywords,
    alternates: { canonical: path },
    robots: { index: contentReady, follow: contentReady },
    openGraph: {
      type: "website",
      locale: "en_NG",
      url: path,
      siteName: SITE_NAME,
      title,
      description,
      images: [image],
    },
    twitter: {
      card: "summary",
      title,
      description,
      images: [SITE_LOGO_PATH],
    },
  };
}

export type StructuredDataMeta = {
  title: string;
  description: string;
  path: string;
  crumb: string;
};

/**
 * WebPage + BreadcrumbList JSON-LD for a subpage. Carries only the copy and
 * URLs verified in the CMS content — never placeholder facts.
 */
export function buildSubpageStructuredData(meta: StructuredDataMeta) {
  const base = publicAppUrl();
  const pageUrl = new URL(meta.path, base).toString();

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: meta.title,
        description: meta.description,
        inLanguage: "en-NG",
        isPartOf: { "@id": `${base}/#website` },
        about: { "@id": `${base}/#organization` },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${pageUrl}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: `${base}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: meta.crumb,
            item: pageUrl,
          },
        ],
      },
    ],
  };
}
