import type { Metadata } from "next";
import { isPlaceholder } from "./website/placeholders";
import type { FaqItem, HomeContent, SiteSettings } from "./website/schema";
import { SITE_ALTERNATE_NAMES, SITE_KEYWORDS, SITE_NAME } from "./site";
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

type VideoStructuredDataInput = {
  youtubeId: string | null;
  title: string;
  description: string;
  posterUrl: string;
};

type SubpageStructuredDataOptions = {
  faq?: FaqItem[];
  video?: VideoStructuredDataInput;
};

/** Returns a trimmed string only when it is real copy, never a placeholder. */
function verifiedText(value: string | null | undefined): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  if (!trimmed || isPlaceholder(trimmed)) return undefined;
  return trimmed;
}

function schemaContactDetails(contact: SiteSettings["contact"]) {
  const phoneLabel = verifiedText(contact.phone.label);
  const phoneHref = verifiedText(contact.phone.href);
  const telephone = phoneLabel ?? phoneHref?.replace(/^tel:/i, "");
  const emailLabel = verifiedText(contact.email.label);
  const emailHref = verifiedText(contact.email.href);
  const email = emailLabel ?? emailHref?.replace(/^mailto:/i, "");
  const streetAddress = verifiedText(contact.addressLines[0]);

  return { telephone, email, streetAddress };
}

const YOUTUBE_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;

function buildVideoObject(
  input: VideoStructuredDataInput,
  base: string,
  pageUrl: string,
) {
  const youtubeId = input.youtubeId?.trim();
  if (!youtubeId || !YOUTUBE_ID_PATTERN.test(youtubeId)) return null;

  return {
    "@type": "VideoObject",
    "@id": `${pageUrl}#video`,
    name: input.title,
    description: input.description,
    thumbnailUrl: [new URL(input.posterUrl, base).toString()],
    embedUrl: `https://www.youtube-nocookie.com/embed/${youtubeId}`,
    contentUrl: `https://www.youtube.com/watch?v=${youtubeId}`,
    publisher: { "@id": `${base}/#organization` },
  };
}

/**
 * Church + WebSite JSON-LD for the homepage. Optional contact details,
 * street address and VideoObject are only emitted when the CMS holds real
 * (non-placeholder) values.
 */
export function buildHomeStructuredData(
  settings: SiteSettings,
  video?: { video: HomeContent["message"]["video"]; description: string },
) {
  const base = publicAppUrl();
  const { telephone, email, streetAddress } = schemaContactDetails(
    settings.contact,
  );

  const graph: Record<string, unknown>[] = [
    {
      "@type": "Church",
      "@id": `${base}/#organization`,
      name: settings.brand.name,
      alternateName: SITE_ALTERNATE_NAMES,
      url: base,
      logo: new URL(SITE_LOGO_PATH, base).toString(),
      image: new URL(SITE_LOGO_PATH, base).toString(),
      description: settings.brand.description,
      sameAs: settings.footer.socials.map(({ href }) => href),
      address: {
        "@type": "PostalAddress",
        ...(streetAddress ? { streetAddress } : {}),
        addressLocality: "Lugbe",
        addressRegion: "Federal Capital Territory",
        addressCountry: "NG",
      },
      ...(telephone ? { telephone } : {}),
      ...(email ? { email } : {}),
      areaServed: {
        "@type": "Place",
        name: "Abuja, Nigeria",
      },
    },
    {
      "@type": "WebSite",
      "@id": `${base}/#website`,
      name: settings.brand.name,
      url: base,
      description: settings.brand.description,
      inLanguage: "en-NG",
      publisher: { "@id": `${base}/#organization` },
    },
  ];

  if (video) {
    const videoObject = buildVideoObject(
      {
        youtubeId: video.video.youtubeId,
        title: video.video.title,
        description: video.description,
        posterUrl: video.video.poster.src,
      },
      base,
      `${base}/`,
    );
    if (videoObject) graph.push(videoObject);
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}

/**
 * WebPage + BreadcrumbList JSON-LD for a subpage, with optional FAQPage and
 * VideoObject nodes. Carries only copy verified in the CMS content — never
 * placeholder facts.
 */
export function buildSubpageStructuredData(
  meta: StructuredDataMeta,
  options: SubpageStructuredDataOptions = {},
) {
  const base = publicAppUrl();
  const pageUrl = new URL(meta.path, base).toString();

  const graph: Record<string, unknown>[] = [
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
  ];

  const faqItems = (options.faq ?? []).filter(
    (item) => !isPlaceholder(item.question) && !isPlaceholder(item.answer),
  );
  if (faqItems.length > 0) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${pageUrl}#faq`,
      url: pageUrl,
      isPartOf: { "@id": `${base}/#website` },
      mainEntity: faqItems.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    });
  }

  if (options.video) {
    const videoObject = buildVideoObject(options.video, base, pageUrl);
    if (videoObject) graph.push(videoObject);
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}
