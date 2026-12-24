import { z } from "zod";
import { createInsertSchema, createUpdateSchema } from "drizzle-zod";
import {
  GATEKEEPER_ARRIVAL_START_DATE,
  gatekeeperGroupValues,
  gatekeeperSexValues,
  gatekeeperSmsStatusValues,
} from "@/lib/gatekeeper/constants";
import { isValidDateOnly, lagosDateString } from "@/lib/gatekeeper/dates";
import {
  events,
  liveState,
  newsletterSubscribers,
  programItems,
  songs,
  testimonies,
  testimonyPrograms,
} from "./db/schema";

/**
 * Zod schemas derived from the Drizzle schema (single source of truth).
 * Used by server actions, forms, and route handlers — never hand-write duplicates.
 */

const slug = z
  .string()
  .trim()
  .min(1, "Slug is required")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Use lowercase letters, numbers and dashes",
  );

const title = (schema: z.ZodString) => schema.trim().min(1, "Title is required");

/* Events */

export const eventInsertSchema = createInsertSchema(events, { slug, title });
export const eventUpdateSchema = createUpdateSchema(events, { slug, title });

/* Program items */

export const programItemInsertSchema = createInsertSchema(programItems, {
  title,
});
export const programItemUpdateSchema = createUpdateSchema(programItems, {
  title,
});

/* Songs */

export const lyricSectionSchema = z.object({
  type: z.enum([
    "verse",
    "chorus",
    "bridge",
    "tag",
    "intro",
    "outro",
    "recitation",
  ]),
  label: z.string().trim().max(40).optional(),
  lines: z.array(z.string().trim()).min(1, "A section needs at least one line"),
});

export const lyricsSchema = z
  .array(lyricSectionSchema)
  .min(1, "Add at least one lyric line");

export const songInsertSchema = createInsertSchema(songs, { slug, title });
export const songUpdateSchema = createUpdateSchema(songs, { slug, title });

/* Live state */

export const liveStateUpdateSchema = createUpdateSchema(liveState).omit({
  eventId: true,
  updatedAt: true,
});

/* Testimonies */

const testimonyAuthorName = z
  .string()
  .trim()
  .min(2, "Please add your name")
  .max(80, "Keep the name under 80 characters");

const testimonyProgramId = z.string().uuid("Choose a program");

export const testimonyInsertSchema = createInsertSchema(testimonies, {
  authorName: testimonyAuthorName,
  body: z
    .string()
    .trim()
    .min(5, "Write a little more")
    .max(2000, "Keep it under 2,000 characters")
    .nullish(),
});

/** Program names managed from the testimony admin dashboard. */
export const testimonyProgramInsertSchema = createInsertSchema(
  testimonyPrograms,
  {
    name: z
      .string()
      .trim()
      .min(2, "Enter a program name")
      .max(80, "Keep the name under 80 characters"),
  },
);

/** Input accepted by the public text submission action. */
export const textTestimonyInputSchema = testimonyInsertSchema
  .pick({ authorName: true, body: true })
  .extend({ programId: testimonyProgramId });

/** Input accepted by the public video finalize action. */
export const videoTestimonyInputSchema = z.object({
  authorName: testimonyAuthorName,
  publicId: z
    .string()
    .trim()
    .min(1)
    .max(400)
    .refine((value) => !value.includes(".."), "Invalid video reference"),
  programId: testimonyProgramId,
});

/* Gatekeeper registrations */

const gatekeeperName = z
  .string()
  .trim()
  .min(2, "Enter your full name.")
  .max(100, "Keep your name under 100 characters.")
  .transform((value) => value.replace(/\s+/g, " "));

const gatekeeperCampus = z
  .string()
  .trim()
  .min(2, "Enter your campus.")
  .max(80, "Keep the campus name under 80 characters.")
  .transform((value) => value.replace(/\s+/g, " "));

const gatekeeperPhone = z
  .string()
  .trim()
  .regex(/^0\d{10}$/, "Enter an 11-digit phone number starting with 0.");

const gatekeeperEmail = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Enter your email address.")
  .max(254, "That email address is too long.")
  .pipe(z.email("Enter a valid email address."));

const gatekeeperArrivalDate = z
  .string()
  .trim()
  .min(1, "Select your date of arrival.")
  .refine(isValidDateOnly, "Enter a valid date of arrival.")
  .refine(
    (value) => value <= lagosDateString(),
    "Date of arrival cannot be in the future.",
  );

const gatekeeperRegistrationArrivalDate = gatekeeperArrivalDate.refine(
  (value) => value >= GATEKEEPER_ARRIVAL_START_DATE,
  "Date of arrival must be on or after 24 December 2026.",
);

export const gatekeeperRegistrationInputSchema = z.object({
  fullName: gatekeeperName,
  sex: z.enum(gatekeeperSexValues, { error: "Select your sex." }),
  group: z.enum(gatekeeperGroupValues, { error: "Select your group." }),
  campus: gatekeeperCampus,
  phone: gatekeeperPhone,
  email: gatekeeperEmail,
  arrivalDate: gatekeeperRegistrationArrivalDate,
});

// Admins can still correct legacy registrations whose arrival predates the
// retreat start date; only the "not in the future" rule applies there.
export const gatekeeperAdminUpdateSchema =
  gatekeeperRegistrationInputSchema.extend({
    arrivalDate: gatekeeperArrivalDate,
  });

export type GatekeeperRegistrationInput = z.infer<
  typeof gatekeeperRegistrationInputSchema
>;

export const gatekeeperGroupFilterSchema = z.enum(gatekeeperGroupValues);
export const gatekeeperSexFilterSchema = z.enum(gatekeeperSexValues);
export const gatekeeperSmsFilterSchema = z.enum(gatekeeperSmsStatusValues);

/* Newsletter */

const newsletterEmail = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Please enter your email address.")
  .max(254, "That email address is too long.")
  .pipe(z.email("Please enter a valid email address."));

export const newsletterSubscriberInsertSchema = createInsertSchema(
  newsletterSubscribers,
  { email: newsletterEmail },
).pick({ email: true });
