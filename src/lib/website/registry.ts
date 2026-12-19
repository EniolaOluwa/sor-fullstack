import { z } from "zod";
import { defaultHomeContent, defaultSettings } from "@/lib/church-site";
import {
  defaultAboutPage,
  defaultEventsPage,
  defaultGivingPage,
  defaultMessagesPage,
  defaultMinistriesPage,
  defaultPlanVisitPage,
} from "@/lib/church-pages";
import type { JsonSchema } from "./json-schema";
import {
  WEBSITE_DOC_KEYS,
  websiteDocSchemas,
  type PageDocKey,
  type WebsiteDocKey,
  type WebsiteDocMap,
} from "./schema";

export type PageRouteInfo = {
  path: string;
  crumb: string;
  label: string;
};

/** Fixed public routes for the editable page documents. */
export const PAGE_ROUTES: Record<PageDocKey, PageRouteInfo> = {
  home: { path: "/", crumb: "Home", label: "Homepage" },
  "plan-a-visit": {
    path: "/plan-a-visit",
    crumb: "Plan a Visit",
    label: "Plan a Visit",
  },
  about: { path: "/about", crumb: "About Us", label: "About" },
  ministries: {
    path: "/ministries",
    crumb: "Ministries",
    label: "Ministries",
  },
  messages: { path: "/messages", crumb: "Messages", label: "Messages" },
  events: { path: "/events", crumb: "Events", label: "Events" },
  giving: { path: "/giving", crumb: "Giving", label: "Giving" },
};

export type WebsiteDocDefinition<K extends WebsiteDocKey = WebsiteDocKey> = {
  key: K;
  label: string;
  description: string;
  publicPath: string | null;
  defaultContent: WebsiteDocMap[K];
};

export const WEBSITE_DOCS: {
  [K in WebsiteDocKey]: WebsiteDocDefinition<K>;
} = {
  settings: {
    key: "settings",
    label: "Site settings",
    description:
      "Brand details, contact and service times, footer, newsletter copy and launch status.",
    publicPath: null,
    defaultContent: defaultSettings,
  },
  home: {
    key: "home",
    label: "Homepage",
    description:
      "Hero, ticker, visit section, latest message, invitation, events teaser and ministry cards.",
    publicPath: "/",
    defaultContent: defaultHomeContent,
  },
  "plan-a-visit": {
    key: "plan-a-visit",
    label: "Plan a Visit",
    description:
      "First-visit steps, service time/location copy, FAQ and closing call to action.",
    publicPath: "/plan-a-visit",
    defaultContent: defaultPlanVisitPage,
  },
  about: {
    key: "about",
    label: "About",
    description: "Story, values, Deeper Life section and closing call to action.",
    publicPath: "/about",
    defaultContent: defaultAboutPage,
  },
  ministries: {
    key: "ministries",
    label: "Ministries",
    description:
      "Ministry spotlights, resource cards and closing call to action.",
    publicPath: "/ministries",
    defaultContent: defaultMinistriesPage,
  },
  messages: {
    key: "messages",
    label: "Messages",
    description:
      "Featured message, message archive, Deeper Life resources and closing call to action.",
    publicPath: "/messages",
    defaultContent: defaultMessagesPage,
  },
  events: {
    key: "events",
    label: "Events",
    description:
      "Weekly gatherings, upcoming events, empty state and closing call to action.",
    publicPath: "/events",
    defaultContent: defaultEventsPage,
  },
  giving: {
    key: "giving",
    label: "Giving",
    description:
      "Giving methods, bank details, giving quote, help panel and closing call to action.",
    publicPath: "/giving",
    defaultContent: defaultGivingPage,
  },
};

export function getDefaultDoc<K extends WebsiteDocKey>(
  key: K,
): WebsiteDocMap[K] {
  return WEBSITE_DOCS[key].defaultContent;
}

/** JSON Schema (input shape) used by the generic CMS form renderer. */
export function getDocJsonSchema(key: WebsiteDocKey): JsonSchema {
  return z.toJSONSchema(websiteDocSchemas[key], {
    io: "input",
    unrepresentable: "any",
  }) as JsonSchema;
}

export { WEBSITE_DOC_KEYS };
export type { WebsiteDocKey };
