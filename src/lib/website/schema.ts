import { z } from "zod";

/**
 * Content contracts for the DLCF Lugbe public website CMS.
 *
 * These schemas are shared by public-page rendering, CMS form validation, the
 * server actions and the seed script. Raw CMS input is always parsed through
 * one of these before it reaches the database or a public page.
 */

const text = (max = 300) =>
  z.string().trim().min(1, "This field is required").max(max, "This value is too long");

const longText = (max = 6000) =>
  z.string().trim().min(1, "This field is required").max(max, "This value is too long");

const nullableText = (max = 500) =>
  z.string().trim().min(1, "This field is required").max(max, "This value is too long").nullable();

export const imageSchema = z.object({
  src: z
    .string()
    .trim()
    .min(1, "Choose an image")
    .refine(
      (value) =>
        value.startsWith("https://res.cloudinary.com/") || value.startsWith("/"),
      "Use an image from the media library",
    ),
  alt: z
    .string()
    .trim()
    .min(1, "Alt text is required")
    .max(240, "Keep alt text under 240 characters"),
  publicId: z.string().trim().min(1).optional(),
});

export const linkSchema = z.object({
  label: z.string().trim().min(1, "This field is required").max(120),
  href: z.string().trim().min(1, "This field is required").max(500),
});

export const docMetaSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Page title is required")
    .max(180, "Keep the title under 180 characters"),
  description: z
    .string()
    .trim()
    .min(1, "Meta description is required")
    .max(320, "Keep the description under 320 characters"),
});

export type SiteImage = z.infer<typeof imageSchema>;
export type SiteLink = z.infer<typeof linkSchema>;
export type DocMeta = z.infer<typeof docMetaSchema>;

/* -------------------------------------------------------------------------- */
/* Shared page building blocks                                                 */
/* -------------------------------------------------------------------------- */

export const pageHeroSchema = z.object({
  eyebrow: text(120),
  titleLead: text(160),
  titleTail: text(160),
  body: longText(700),
  image: imageSchema.nullable(),
  imagePosition: text(40),
});

export const pageCtaSchema = z.object({
  eyebrow: text(120),
  titleLead: text(160),
  titleTail: text(160),
  body: longText(500),
  primary: linkSchema,
  secondary: linkSchema.nullable(),
});

export type PageHeroContent = z.infer<typeof pageHeroSchema>;
export type PageCtaContent = z.infer<typeof pageCtaSchema>;

export const faqItemSchema = z.object({
  question: text(240),
  answer: longText(2500),
});

export type FaqItem = z.infer<typeof faqItemSchema>;

export const resourceLinkSchema = linkSchema.extend({
  description: longText(400),
});

export type ResourceLink = z.infer<typeof resourceLinkSchema>;

const paragraphListSchema = z
  .array(longText(2500))
  .min(1, "Add at least one paragraph");

/* -------------------------------------------------------------------------- */
/* Site settings                                                               */
/* -------------------------------------------------------------------------- */

export const socialPlatformValues = ["facebook", "instagram", "x"] as const;
export type SocialPlatform = (typeof socialPlatformValues)[number];

export const settingsSchema = z.object({
  brand: z.object({
    name: text(120),
    shortName: text(80),
    wordmarkLead: text(40),
    wordmarkTail: text(40),
    eyebrow: text(160),
    description: longText(700),
  }),
  contact: z.object({
    serviceTimesLabel: text(80),
    serviceTimes: z.array(text(100)).min(1, "Add at least one service time"),
    addressLabel: text(80),
    addressLines: z.array(text(180)).min(1, "Add at least one address line"),
    maps: z.object({
      google: text(800),
      apple: text(800),
    }),
    phone: z.object({
      label: text(100),
      href: nullableText(120),
    }),
    email: z.object({
      label: text(160),
      href: nullableText(220),
    }),
  }),
  newsletter: z.object({
    eyebrow: text(80),
    title: text(120),
    body: longText(600),
    fieldLabel: text(80),
    placeholder: text(120),
    submitLabel: text(60),
    sendingLabel: text(60),
    privacy: longText(400),
    successMessage: longText(300),
    duplicateMessage: longText(300),
  }),
  footer: z.object({
    blurb: longText(600),
    visitHeading: text(60),
    exploreHeading: text(60),
    connectHeading: text(60),
    explore: z.array(linkSchema).min(1, "Add at least one footer link"),
    mapLabel: text(120),
    findLabel: text(60),
    review: linkSchema,
    socialsLabel: text(120),
    socials: z
      .array(
        linkSchema.extend({
          platform: z.enum(socialPlatformValues),
        }),
      )
      .min(1, "Add at least one social link"),
    copyrightYear: text(8),
    legal: text(200),
    backToTop: text(60),
  }),
  contentReady: z.boolean(),
});

export type SiteSettings = z.infer<typeof settingsSchema>;

/* -------------------------------------------------------------------------- */
/* Homepage                                                                    */
/* -------------------------------------------------------------------------- */

export const homeSchema = z.object({
  meta: docMetaSchema,
  hero: z.object({
    eyebrow: text(160),
    headingLead: text(120),
    headingTail: text(120),
    headingEmphasis: text(60),
    subline: longText(400),
    primaryCta: linkSchema,
    image: imageSchema,
    scrollLabel: text(60),
  }),
  ticker: z.object({
    phrase: text(80),
  }),
  visit: z.object({
    eyebrow: text(100),
    title: longText(220),
    highlight: text(120),
    body: longText(600),
    detailsLabel: text(80),
    gallery: z
      .array(imageSchema)
      .length(3, "The visit gallery needs exactly three images"),
  }),
  message: z.object({
    eyebrow: text(80),
    title: text(140),
    body: longText(700),
    cta: linkSchema,
    video: z.object({
      youtubeId: nullableText(80),
      eyebrow: text(80),
      title: text(180),
      poster: imageSchema,
      watchUrl: text(800),
    }),
  }),
  invitation: z.object({
    eyebrow: text(80),
    title: text(140),
    titleTail: text(180),
    paragraphs: paragraphListSchema,
    signatureLead: text(100),
    signatureName: text(160),
    cta: linkSchema,
    badge: text(120),
    mainImage: imageSchema,
    communityImage: imageSchema,
  }),
  events: z.object({
    eyebrow: text(100),
    titleLead: text(140),
    titleTail: text(140),
    body: longText(600),
    cta: linkSchema,
    card: z.object({
      eyebrow: text(100),
      items: z.array(text(120)).min(1, "Add at least one item"),
      footnote: text(180),
    }),
  }),
  ministries: z.object({
    eyebrow: text(100),
    title: text(140),
    body: longText(600),
    cards: z
      .array(
        z.object({
          tag: text(60),
          title: text(100),
          body: longText(600),
          cta: linkSchema,
          image: imageSchema,
        }),
      )
      .min(1, "Add at least one ministry card"),
  }),
});

export type HomeContent = z.infer<typeof homeSchema>;

/* -------------------------------------------------------------------------- */
/* Plan a Visit                                                                */
/* -------------------------------------------------------------------------- */

export const expectStepSchema = z.object({
  icon: z.enum(["welcome", "worship", "word"]),
  title: text(120),
  body: longText(700),
});

export const planVisitSchema = z.object({
  meta: docMetaSchema,
  hero: pageHeroSchema,
  expect: z.object({
    eyebrow: text(100),
    titleLead: text(140),
    titleTail: text(140),
    body: longText(500),
    items: z.array(expectStepSchema).min(1, "Add at least one step"),
  }),
  details: z.object({
    eyebrow: text(100),
    titleLead: text(140),
    titleTail: text(140),
    body: longText(700),
  }),
  faq: z.object({
    eyebrow: text(100),
    titleLead: text(140),
    titleTail: text(140),
    body: longText(600),
    contactPrompt: text(180),
    items: z.array(faqItemSchema).min(1, "Add at least one question"),
  }),
  cta: pageCtaSchema,
});

export type PlanVisitPageContent = z.infer<typeof planVisitSchema>;

/* -------------------------------------------------------------------------- */
/* About                                                                       */
/* -------------------------------------------------------------------------- */

export const aboutSchema = z.object({
  meta: docMetaSchema,
  hero: pageHeroSchema,
  who: z.object({
    eyebrow: text(100),
    titleLead: text(140),
    titleTail: text(140),
    paragraphs: paragraphListSchema,
    image: imageSchema,
    badge: text(120),
  }),
  values: z.object({
    eyebrow: text(100),
    titleLead: text(140),
    titleTail: text(180),
    items: z
      .array(
        z.object({
          icon: z.enum(["word", "prayer", "worship", "community"]),
          title: text(100),
          body: longText(600),
        }),
      )
      .min(1, "Add at least one value"),
  }),
  dclm: z.object({
    eyebrow: text(100),
    titleLead: text(140),
    titleTail: text(180),
    paragraphs: paragraphListSchema,
    cta: linkSchema,
  }),
  cta: pageCtaSchema,
});

export type AboutPageContent = z.infer<typeof aboutSchema>;

/* -------------------------------------------------------------------------- */
/* Ministries                                                                  */
/* -------------------------------------------------------------------------- */

export const ministrySpotlightSchema = z.object({
  id: z
    .string()
    .trim()
    .min(1, "Anchor ID is required")
    .max(60)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and dashes"),
  index: text(8),
  tag: text(60),
  title: text(100),
  lead: longText(500),
  paragraphs: paragraphListSchema,
  detailIcon: z.enum(["clock", "message"]),
  detailLabel: text(100),
  detailValue: text(300),
  image: imageSchema,
  imagePosition: text(40),
  cta: linkSchema,
});

export const ministriesSchema = z.object({
  meta: docMetaSchema,
  hero: pageHeroSchema,
  intro: z.object({
    eyebrow: text(100),
    titleLead: text(140),
    titleTail: text(140),
    body: longText(600),
  }),
  spotlights: z.array(ministrySpotlightSchema).min(1, "Add at least one ministry"),
  beyond: z.object({
    eyebrow: text(100),
    titleLead: text(140),
    titleTail: text(140),
    body: longText(600),
    links: z.array(resourceLinkSchema).min(1, "Add at least one resource"),
  }),
  cta: pageCtaSchema,
});

export type MinistriesPageContent = z.infer<typeof ministriesSchema>;

/* -------------------------------------------------------------------------- */
/* Messages                                                                    */
/* -------------------------------------------------------------------------- */

export const messageItemSchema = z.object({
  title: text(200),
  speaker: text(120),
  date: text(80),
  watchUrl: text(800),
  image: imageSchema,
});

export const messagesSchema = z.object({
  meta: docMetaSchema,
  hero: pageHeroSchema,
  featured: z.object({
    eyebrow: text(100),
    titleLead: text(140),
    titleTail: text(140),
    body: longText(700),
    points: z.array(text(160)).min(1, "Add at least one point"),
    watchUrl: text(800),
  }),
  archive: z.object({
    eyebrow: text(100),
    titleLead: text(140),
    titleTail: text(140),
    body: longText(500),
    items: z.array(messageItemSchema),
  }),
  resources: z.object({
    eyebrow: text(100),
    titleLead: text(140),
    titleTail: text(160),
    body: longText(500),
    items: z.array(resourceLinkSchema).min(1, "Add at least one resource"),
  }),
  cta: pageCtaSchema,
});

export type MessagesPageContent = z.infer<typeof messagesSchema>;
export type MessageItem = z.infer<typeof messageItemSchema>;

/* -------------------------------------------------------------------------- */
/* Events                                                                      */
/* -------------------------------------------------------------------------- */

export const recurringGatheringSchema = z.object({
  title: text(120),
  tag: text(60),
  body: longText(600),
  when: text(180),
  cta: linkSchema,
  image: imageSchema,
});

export const eventItemSchema = z.object({
  title: text(180),
  date: text(100),
  time: text(100).nullable(),
  location: text(200),
  description: longText(1200),
  cta: linkSchema.nullable(),
});

export const eventsSchema = z.object({
  meta: docMetaSchema,
  hero: pageHeroSchema,
  recurring: z.object({
    eyebrow: text(100),
    titleLead: text(140),
    titleTail: text(140),
    body: longText(600),
    items: z.array(recurringGatheringSchema).min(1, "Add at least one gathering"),
  }),
  upcoming: z.object({
    eyebrow: text(100),
    titleLead: text(140),
    titleTail: text(140),
    body: longText(600),
    items: z.array(eventItemSchema),
    empty: z.object({
      title: text(180),
      body: longText(600),
      cta: linkSchema,
      secondary: linkSchema,
    }),
  }),
  cta: pageCtaSchema,
});

export type EventsPageContent = z.infer<typeof eventsSchema>;
export type EventItem = z.infer<typeof eventItemSchema>;
export type RecurringGathering = z.infer<typeof recurringGatheringSchema>;

/* -------------------------------------------------------------------------- */
/* Giving                                                                      */
/* -------------------------------------------------------------------------- */

export const givingDetailSchema = z.object({
  label: text(80),
  value: text(160),
});

export const givingSchema = z.object({
  meta: docMetaSchema,
  hero: pageHeroSchema,
  ways: z.object({
    eyebrow: text(100),
    titleLead: text(140),
    titleTail: text(140),
    body: longText(600),
    online: z.object({
      tag: text(60),
      title: text(100),
      body: longText(500),
      cta: linkSchema,
    }),
    bank: z.object({
      tag: text(60),
      title: text(100),
      body: longText(500),
      details: z.array(givingDetailSchema).min(1, "Add at least one bank detail"),
    }),
    inPerson: z.object({
      tag: text(60),
      title: text(100),
      body: longText(700),
      cta: linkSchema,
    }),
  }),
  why: z.object({
    eyebrow: text(100),
    titleLead: text(140),
    titleTail: text(140),
    paragraphs: paragraphListSchema,
    quote: z.object({
      text: longText(800),
      reference: text(100),
    }),
  }),
  help: z.object({
    eyebrow: text(100),
    titleLead: text(140),
    titleTail: text(140),
    body: longText(500),
  }),
  cta: pageCtaSchema,
});

export type GivingPageContent = z.infer<typeof givingSchema>;
export type GivingDetail = z.infer<typeof givingDetailSchema>;

/* -------------------------------------------------------------------------- */
/* Registry                                                                    */
/* -------------------------------------------------------------------------- */

export const WEBSITE_DOC_KEYS = [
  "settings",
  "home",
  "plan-a-visit",
  "about",
  "ministries",
  "messages",
  "events",
  "giving",
] as const;

export type WebsiteDocKey = (typeof WEBSITE_DOC_KEYS)[number];

export const PAGE_DOC_KEYS = [
  "home",
  "plan-a-visit",
  "about",
  "ministries",
  "messages",
  "events",
  "giving",
] as const;

export type PageDocKey = (typeof PAGE_DOC_KEYS)[number];

export const websiteDocSchemas = {
  settings: settingsSchema,
  home: homeSchema,
  "plan-a-visit": planVisitSchema,
  about: aboutSchema,
  ministries: ministriesSchema,
  messages: messagesSchema,
  events: eventsSchema,
  giving: givingSchema,
} satisfies Record<WebsiteDocKey, z.ZodType>;

export type WebsiteDocMap = {
  settings: SiteSettings;
  home: HomeContent;
  "plan-a-visit": PlanVisitPageContent;
  about: AboutPageContent;
  ministries: MinistriesPageContent;
  messages: MessagesPageContent;
  events: EventsPageContent;
  giving: GivingPageContent;
};

export type WebsiteDocContent<K extends WebsiteDocKey = WebsiteDocKey> =
  WebsiteDocMap[K];

export function isWebsiteDocKey(value: string): value is WebsiteDocKey {
  return (WEBSITE_DOC_KEYS as readonly string[]).includes(value);
}
