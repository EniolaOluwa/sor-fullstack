import { relations, sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  smallint,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

/**
 * Single source of truth for the database.
 * Types (`$inferSelect` / `$inferInsert`) and zod schemas (`src/server/validation.ts`)
 * are derived from this file — never hand-write duplicates.
 */

import type { WebsiteDocContent } from "../../lib/website/schema";
import {
  gatekeeperEmailStatusValues,
  gatekeeperGroupValues,
  gatekeeperSexValues,
  gatekeeperSmsStatusValues,
} from "../../lib/gatekeeper/constants";

export const liveModeValues = ["idle", "program", "song", "qr"] as const;
export const liveModeEnum = pgEnum("live_mode", liveModeValues);

export const cmsRoleValues = ["owner", "editor"] as const;
export const cmsRoleEnum = pgEnum("cms_role", cmsRoleValues);

export type CmsRole = (typeof cmsRoleValues)[number];

export const testimonyKindValues = ["text", "video"] as const;
export const testimonyKindEnum = pgEnum("testimony_kind", testimonyKindValues);

export const gatekeeperSexEnum = pgEnum(
  "gatekeeper_sex",
  gatekeeperSexValues,
);
export const gatekeeperGroupEnum = pgEnum(
  "gatekeeper_group",
  gatekeeperGroupValues,
);
export const gatekeeperSmsStatusEnum = pgEnum(
  "gatekeeper_sms_status",
  gatekeeperSmsStatusValues,
);
export const gatekeeperEmailStatusEnum = pgEnum(
  "gatekeeper_email_status",
  gatekeeperEmailStatusValues,
);

export type LyricSection = {
  type: "verse" | "chorus" | "bridge" | "tag" | "intro" | "outro" | "recitation";
  label?: string;
  lines: string[];
};

export const events = pgTable("events", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  tagline: text("tagline"),
  venue: text("venue"),
  startsAt: timestamp("starts_at", { withTimezone: true }),
  coverImageUrl: text("cover_image_url"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const programItems = pgTable(
  "program_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    eventId: uuid("event_id")
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),
    position: integer("position").notNull().default(0),
    title: text("title").notNull(),
    description: text("description"),
    startsAt: timestamp("starts_at", { withTimezone: true }),
    isVisible: boolean("is_visible").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("program_items_event_position_idx").on(t.eventId, t.position)],
);

export const songs = pgTable(
  "songs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    eventId: uuid("event_id")
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    songKey: text("song_key"),
    author: text("author"),
    lyrics: jsonb("lyrics").$type<LyricSection[]>().notNull().default([]),
    position: integer("position").notNull().default(0),
    isVisible: boolean("is_visible").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex("songs_event_slug_idx").on(t.eventId, t.slug),
    index("songs_event_position_idx").on(t.eventId, t.position),
  ],
);

/**
 * Admin-curated membership of songs in a program item (e.g. a performance set).
 * Order is taken from `songs.position`, so no position column is needed here.
 */
export const programItemSongs = pgTable(
  "program_item_songs",
  {
    programItemId: uuid("program_item_id")
      .notNull()
      .references(() => programItems.id, { onDelete: "cascade" }),
    songId: uuid("song_id")
      .notNull()
      .references(() => songs.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.programItemId, t.songId] })],
);

export const liveState = pgTable("live_state", {
  eventId: uuid("event_id")
    .primaryKey()
    .references(() => events.id, { onDelete: "cascade" }),
  mode: liveModeEnum("mode").notNull().default("idle"),
  programItemId: uuid("program_item_id").references(() => programItems.id, {
    onDelete: "set null",
  }),
  songId: uuid("song_id").references(() => songs.id, { onDelete: "set null" }),
  message: text("message"),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull().default("admin"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

/**
 * Lightweight first-party analytics. One row per audience page view; unique
 * visitors are counted by `visitorId` (a random id kept in localStorage).
 * No IP addresses are stored.
 */
export const visits = pgTable(
  "visits",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    visitorId: uuid("visitor_id").notNull(),
    path: text("path").notNull(),
    deviceType: text("device_type").notNull(),
    os: text("os"),
    browser: text("browser"),
    userAgent: text("user_agent"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("visits_created_at_idx").on(t.createdAt),
    index("visits_visitor_idx").on(t.visitorId),
  ],
);

/**
 * Programs for the standalone Testimony product (e.g. Sunday services). The
 * public dropdown only shows active programs; the admin manages the list from
 * its dashboard. Independent of Sound of Revival's program items.
 */
export const testimonyPrograms = pgTable(
  "testimony_programs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull().unique(),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("testimony_programs_created_at_idx").on(t.createdAt)],
);

/**
 * Audience testimonies — the standalone "Testimony" product. Either written
 * text or a short video (max 2 minutes) hosted on Cloudinary. Reviewable only
 * in its own admin; there is intentionally no public wall yet.
 */
export const testimonies = pgTable(
  "testimonies",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    kind: testimonyKindEnum("kind").notNull(),
    /** Program in which the miracle took place (required on submission). */
    programId: uuid("program_id").references(() => testimonyPrograms.id, {
      onDelete: "set null",
    }),
    /** Nullable only for legacy anonymous rows — new submissions require a name. */
    authorName: text("author_name"),
    /** Written testimony (kind = "text"). */
    body: text("body"),
    /** Cloudinary playback URL (kind = "video"). */
    videoUrl: text("video_url"),
    /** Cloudinary public id — needed to delete the asset later. */
    videoPublicId: text("video_public_id"),
    /** Duration in seconds as reported by Cloudinary. */
    videoDurationSeconds: integer("video_duration_seconds"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("testimonies_created_at_idx").on(t.createdAt),
    index("testimonies_program_idx").on(t.programId),
  ],
);

/**
 * Visit tracking for the standalone Testimony product. Kept separate from the
 * Sound of Revival `visits` table so the two products never share analytics.
 * Country/region/city are derived from the request IP at write time — the raw
 * IP address itself is never stored.
 */
export const testimonyVisits = pgTable(
  "testimony_visits",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    visitorId: uuid("visitor_id").notNull(),
    path: text("path").notNull(),
    deviceType: text("device_type").notNull(),
    os: text("os"),
    browser: text("browser"),
    userAgent: text("user_agent"),
    country: text("country"),
    region: text("region"),
    city: text("city"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("testimony_visits_created_at_idx").on(t.createdAt),
    index("testimony_visits_visitor_idx").on(t.visitorId),
  ],
);

/**
 * Public homepage newsletter signup. Only the normalized email address and
 * signup time are stored — no IP or marketing profile. Managed exclusively by
 * `src/server/services/newsletter.ts`; duplicates are collapsed by the unique
 * constraint so repeated submissions stay idempotent.
 */
export const newsletterSubscribers = pgTable(
  "newsletter_subscribers",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    email: text("email").notNull().unique(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("newsletter_subscribers_created_at_idx").on(t.createdAt)],
);

/**
 * Gatekeeper retreat registrations. Kept separate from SOR events, Testimony
 * and the website CMS. Phone numbers are stored as 11 local digits and are
 * unique so one number cannot trigger repeated participant SMS.
 */
export const gatekeeperRegistrations = pgTable(
  "gatekeeper_registrations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    registrationNumber: text("registration_number").notNull().unique(),
    fullName: text("full_name").notNull(),
    sex: gatekeeperSexEnum("sex").notNull(),
    group: gatekeeperGroupEnum("group").notNull(),
    /**
     * Auto-assigned Bible study group (1–8), balanced across non-invitee
     * registrations. Invitees do not belong to a Bible study group.
     */
    bibleStudyGroup: smallint("bible_study_group"),
    campus: text("campus").notNull(),
    phone: text("phone").notNull().unique(),
    email: text("email").notNull(),
    arrivalDate: date("arrival_date", { mode: "string" }).notNull(),
    /** Bearer token for the public "download my ID card" link. */
    cardToken: text("card_token").notNull().unique(),
    /** Bearer token embedded in the ID card QR for public verification. */
    verifyToken: text("verify_token").notNull().unique(),
    smsStatus: gatekeeperSmsStatusEnum("sms_status")
      .notNull()
      .default("not_configured"),
    smsMessageId: text("sms_message_id"),
    smsError: text("sms_error"),
    smsAttempts: integer("sms_attempts").notNull().default(0),
    smsSentAt: timestamp("sms_sent_at", { withTimezone: true }),
    /**
     * Assignment SMS (welcome + Bible study group + programme link). Kept
     * separately from the legacy welcome columns so existing registrations can
     * receive the new message once without disturbing earlier history.
     */
    groupSmsStatus: gatekeeperSmsStatusEnum("group_sms_status"),
    groupSmsMessageId: text("group_sms_message_id"),
    groupSmsError: text("group_sms_error"),
    groupSmsAttempts: integer("group_sms_attempts").notNull().default(0),
    groupSmsSentAt: timestamp("group_sms_sent_at", { withTimezone: true }),
    groupSmsClaimedAt: timestamp("group_sms_claimed_at", { withTimezone: true }),
    /** Assignment email (Resend), tracked independently from SMS. */
    emailStatus: gatekeeperEmailStatusEnum("email_status"),
    emailMessageId: text("email_message_id"),
    emailError: text("email_error"),
    emailAttempts: integer("email_attempts").notNull().default(0),
    emailSentAt: timestamp("email_sent_at", { withTimezone: true }),
    emailClaimedAt: timestamp("email_claimed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("gatekeeper_registrations_arrival_idx").on(t.arrivalDate),
    index("gatekeeper_registrations_group_idx").on(t.group),
    index("gatekeeper_registrations_bible_group_idx").on(t.bibleStudyGroup),
    index("gatekeeper_registrations_created_idx").on(t.createdAt),
    index("gatekeeper_registrations_sms_idx").on(t.smsStatus),
    index("gatekeeper_registrations_group_sms_idx").on(t.groupSmsStatus),
    index("gatekeeper_registrations_email_idx").on(t.emailStatus),
    check(
      "gatekeeper_registrations_bible_study_group_check",
      sql`${t.bibleStudyGroup} between 1 and 8`,
    ),
  ],
);

/*
 * Website CMS — intentionally separate from the Sound of Revival `users` table
 * and cookie. Content documents are JSON validated against the Zod contracts in
 * `src/lib/website/schema.ts`.
 */
export const cmsUsers = pgTable("cms_users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  role: cmsRoleEnum("role").notNull().default("editor"),
  isActive: boolean("is_active").notNull().default(true),
  lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const cmsSessions = pgTable(
  "cms_sessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => cmsUsers.id, { onDelete: "cascade" }),
    lastActivityAt: timestamp("last_activity_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("cms_sessions_user_idx").on(t.userId),
    index("cms_sessions_expires_idx").on(t.expiresAt),
  ],
);

export const websiteContent = pgTable("website_content", {
  key: text("key").primaryKey(),
  content: jsonb("content").$type<WebsiteDocContent>().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedBy: uuid("updated_by").references(() => cmsUsers.id, {
    onDelete: "set null",
  }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const websiteRevisions = pgTable(
  "website_revisions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    pageKey: text("page_key")
      .notNull()
      .references(() => websiteContent.key, { onDelete: "cascade" }),
    content: jsonb("content").$type<WebsiteDocContent>().notNull(),
    createdBy: uuid("created_by").references(() => cmsUsers.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("website_revisions_page_created_idx").on(t.pageKey, t.createdAt),
  ],
);

export const websiteMedia = pgTable(
  "website_media",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    publicId: text("public_id").notNull().unique(),
    secureUrl: text("secure_url").notNull(),
    width: integer("width").notNull(),
    height: integer("height").notNull(),
    format: text("format").notNull(),
    bytes: integer("bytes").notNull(),
    alt: text("alt").notNull().default(""),
    folder: text("folder").notNull(),
    createdBy: uuid("created_by").references(() => cmsUsers.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("website_media_created_at_idx").on(t.createdAt)],
);

export const eventsRelations = relations(events, ({ many, one }) => ({
  programItems: many(programItems),
  songs: many(songs),
  liveState: one(liveState),
}));

export const programItemsRelations = relations(programItems, ({ one, many }) => ({
  event: one(events, {
    fields: [programItems.eventId],
    references: [events.id],
  }),
  songs: many(programItemSongs),
}));

export const songsRelations = relations(songs, ({ one, many }) => ({
  event: one(events, { fields: [songs.eventId], references: [events.id] }),
  programItems: many(programItemSongs),
}));

export const programItemSongsRelations = relations(
  programItemSongs,
  ({ one }) => ({
    programItem: one(programItems, {
      fields: [programItemSongs.programItemId],
      references: [programItems.id],
    }),
    song: one(songs, {
      fields: [programItemSongs.songId],
      references: [songs.id],
    }),
  }),
);

export const liveStateRelations = relations(liveState, ({ one }) => ({
  event: one(events, {
    fields: [liveState.eventId],
    references: [events.id],
  }),
  programItem: one(programItems, {
    fields: [liveState.programItemId],
    references: [programItems.id],
  }),
  song: one(songs, {
    fields: [liveState.songId],
    references: [songs.id],
  }),
}));

export type Event = typeof events.$inferSelect;
export type NewEvent = typeof events.$inferInsert;
export type ProgramItem = typeof programItems.$inferSelect;
export type NewProgramItem = typeof programItems.$inferInsert;
export type Song = typeof songs.$inferSelect;
export type NewSong = typeof songs.$inferInsert;
export type ProgramItemSong = typeof programItemSongs.$inferSelect;
export type NewProgramItemSong = typeof programItemSongs.$inferInsert;
export type LiveState = typeof liveState.$inferSelect;
export type NewLiveState = typeof liveState.$inferInsert;
export type Testimony = typeof testimonies.$inferSelect;
export type NewTestimony = typeof testimonies.$inferInsert;
export type TestimonyKind = (typeof testimonyKindValues)[number];
export type TestimonyProgram = typeof testimonyPrograms.$inferSelect;
export type NewTestimonyProgram = typeof testimonyPrograms.$inferInsert;
export type TestimonyVisit = typeof testimonyVisits.$inferSelect;
export type NewTestimonyVisit = typeof testimonyVisits.$inferInsert;
export type NewsletterSubscriber = typeof newsletterSubscribers.$inferSelect;
export type NewNewsletterSubscriber = typeof newsletterSubscribers.$inferInsert;
export type CmsUser = typeof cmsUsers.$inferSelect;
export type NewCmsUser = typeof cmsUsers.$inferInsert;
export type CmsSession = typeof cmsSessions.$inferSelect;
export type NewCmsSession = typeof cmsSessions.$inferInsert;
export type WebsiteContentRow = typeof websiteContent.$inferSelect;
export type WebsiteRevision = typeof websiteRevisions.$inferSelect;
export type WebsiteMedia = typeof websiteMedia.$inferSelect;
export type NewWebsiteMedia = typeof websiteMedia.$inferInsert;
export type LiveMode = (typeof liveModeValues)[number];
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Visit = typeof visits.$inferSelect;
export type NewVisit = typeof visits.$inferInsert;
