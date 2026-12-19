import type { WebsiteDocKey } from "./schema";

/**
 * Editorial SEO/AEO guidance per page. Terms are not meta keywords — they are
 * a checklist shown in the CMS so titles, descriptions and body copy cover the
 * search intent the page is meant to rank for. The first term is the primary.
 */
export type SeoGuidance = {
  terms: string[];
  intent: string;
};

export const SEO_PAGE_PATHS: Partial<Record<WebsiteDocKey, string>> = {
  home: "/",
  "plan-a-visit": "/plan-a-visit",
  about: "/about",
  ministries: "/ministries",
  messages: "/messages",
  events: "/events",
  giving: "/giving",
};

export const SEO_GUIDANCE: Partial<Record<WebsiteDocKey, SeoGuidance>> = {
  home: {
    terms: [
      "DLCF Lugbe",
      "Deeper Life",
      "Lugbe",
      "Abuja",
      "campus church",
      "Prayer Rain",
      "Push Sunday",
    ],
    intent:
      "Brand + local discovery: people searching for DLCF Lugbe, Deeper Life in Lugbe/Abuja, or a campus church near Baze University.",
  },
  "plan-a-visit": {
    terms: [
      "Plan a Visit",
      "service times",
      "Lugbe",
      "Abuja",
      "Sunday",
      "first visit",
      "directions",
    ],
    intent:
      "Local visit intent: service times, what to expect, location and directions for a first-time visitor.",
  },
  about: {
    terms: [
      "DLCF Lugbe Region",
      "Deeper Life",
      "Abuja",
      "campus church",
      "Prayer Rain",
      "Push Sunday",
      "community",
    ],
    intent:
      "Entity + trust: who DLCF Lugbe Region is, its connection to Deeper Life Bible Church and its values.",
  },
  ministries: {
    terms: [
      "Prayer Rain",
      "Push Sunday",
      "Testimony",
      "Lugbe",
      "Abuja",
      "ministries",
    ],
    intent:
      "Ministry discovery: Prayer Rain, Push Sunday and Testimony, with links to the Deeper Life resource library.",
  },
  messages: {
    terms: [
      "messages",
      "sermons",
      "Deeper Life",
      "Abuja",
      "Lugbe",
      "Bible teaching",
    ],
    intent:
      "Teaching intent: watch the latest message and find Deeper Life sermons and Bible teaching online.",
  },
  events: {
    terms: [
      "events",
      "Lugbe",
      "Abuja",
      "Prayer Rain",
      "Push Sunday",
      "gatherings",
      "church events",
    ],
    intent:
      "Event intent: weekly gatherings and upcoming church events in Lugbe, Abuja.",
  },
  giving: {
    terms: [
      "giving",
      "DLCF Lugbe",
      "Deeper Life",
      "Abuja",
      "bank transfer",
      "online giving",
    ],
    intent:
      "Giving intent: how to give to DLCF Lugbe Region online, by bank transfer or in person.",
  },
};
