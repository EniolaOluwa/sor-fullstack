import { z } from "zod";

/**
 * Shared contract for live registration welcomes on the public QR display.
 * Keep this module free of server imports so the SSE route and the display
 * client validate the exact same payload.
 */

export const GATEKEEPER_REGISTRATION_EVENTS_PATH =
  "/api/gatekeeper/registration-events";
export const GATEKEEPER_REGISTRATION_WELCOME_EVENT = "registration";

export const gatekeeperRegistrationWelcomeSchema = z.object({
  // Opaque event id — never the registration's database id.
  id: z.string().uuid(),
  fullName: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .transform((value) => value.replace(/\s+/g, " ")),
});

export type GatekeeperRegistrationWelcomeEvent = z.infer<
  typeof gatekeeperRegistrationWelcomeSchema
>;
