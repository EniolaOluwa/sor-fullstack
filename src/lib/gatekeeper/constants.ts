/**
 * Shared Gatekeeper constants. This file is imported by both server code
 * (Drizzle enums, Zod contracts) and client components, so it must stay free
 * of Node/Next server imports.
 */

export const GATEKEEPER_BRAND = "Gatekeeper";
export const GATEKEEPER_THEME = "Fresh Focus on Jesus Our Redeemer";
export const GATEKEEPER_ID_PREFIX = "FFJ";
export const GATEKEEPER_TIME_ZONE = "Africa/Lagos";
export const GATEKEEPER_PAGE_SIZE = 20;

export const GATEKEEPER_BASE_PATH = "/gatekeeper";
export const GATEKEEPER_LOGIN_PATH = "/gatekeeper/login";
export const GATEKEEPER_REGISTER_PATH = "/gatekeeper/register";
export const GATEKEEPER_REGISTER_QR_PATH = "/gatekeeper/register/qr";
export const GATEKEEPER_OFFLINE_PATH = "/gatekeeper/offline";
export const GATEKEEPER_REGISTRATIONS_PATH = "/gatekeeper/registrations";
export const GATEKEEPER_SCAN_PATH = "/gatekeeper/scan";
export const GATEKEEPER_EXPORT_PATH = "/gatekeeper/export";
export const GATEKEEPER_MANIFEST_PATH = "/gatekeeper/manifest.webmanifest";
export const GATEKEEPER_SERVICE_WORKER_PATH = "/gatekeeper-sw.js";
export const GATEKEEPER_PWA_SCOPE = "/gatekeeper";
export const GATEKEEPER_OFFLINE_URL = "/gatekeeper/offline";

export const gatekeeperSexValues = ["male", "female"] as const;
export type GatekeeperSex = (typeof gatekeeperSexValues)[number];

export const gatekeeperSexLabels: Record<GatekeeperSex, string> = {
  male: "Male",
  female: "Female",
};

export const gatekeeperSexOptions = gatekeeperSexValues.map((value) => ({
  value,
  label: gatekeeperSexLabels[value],
}));

export const gatekeeperGroupValues = [
  "von",
  "fha",
  "aco",
  "solid_rock",
  "invitee",
  "galadimawa",
] as const;
export type GatekeeperGroup = (typeof gatekeeperGroupValues)[number];

export const gatekeeperGroupLabels: Record<GatekeeperGroup, string> = {
  von: "VON",
  fha: "FHA",
  aco: "Aco",
  solid_rock: "Solid Rock",
  invitee: "Invitee",
  galadimawa: "Galadimawa",
};

export const gatekeeperGroupOptions = gatekeeperGroupValues.map((value) => ({
  value,
  label: gatekeeperGroupLabels[value],
}));

export const gatekeeperSmsStatusValues = [
  "pending",
  "accepted",
  "failed",
  "not_configured",
] as const;
export type GatekeeperSmsStatus = (typeof gatekeeperSmsStatusValues)[number];

export const gatekeeperSmsStatusLabels: Record<
  GatekeeperSmsStatus,
  string
> = {
  pending: "Sending",
  accepted: "Sent",
  failed: "Failed",
  not_configured: "Not configured",
};

export const GATEKEEPER_ADMIN_ROLES = ["admin", "superadmin"] as const;

export type GatekeeperActorRole = "admin" | "superadmin" | "gatekeeper";

export const gatekeeperActorRoleLabels: Record<GatekeeperActorRole, string> = {
  admin: "Admin",
  superadmin: "Superadmin",
  gatekeeper: "Gatekeeper admin",
};

/** Only superadmins and the dedicated environment account may do these. */
export function canDeleteOrExport(role: GatekeeperActorRole): boolean {
  return role === "superadmin" || role === "gatekeeper";
}
