"use server";

import {
  GATEKEEPER_BASE_PATH,
  gatekeeperBibleStudyGroupLabel,
  gatekeeperGroupLabels,
} from "@/lib/gatekeeper/constants";
import { requireGatekeeperActor } from "@/server/gatekeeper/guards";
import { getGatekeeperRegistrationByVerifyToken } from "@/server/services/gatekeeper";

export type GatekeeperScanResult =
  | {
      status: "valid";
      registration: {
        id: string;
        fullName: string;
        registrationNumber: string;
        groupLabel: string;
        bibleStudyGroupLabel: string | null;
        arrivalDate: string;
      };
    }
  | {
      status: "invalid";
      reason: "not_gatekeeper" | "not_found" | "unreadable";
    }
  | { status: "error"; message: string };

const VERIFY_PATH_PATTERN = new RegExp(
  `^${GATEKEEPER_BASE_PATH}/verify/([A-Za-z0-9_-]{16,200})/?$`,
);

/**
 * Validates a scanned QR payload against the registration database.
 * Only the decoded text is received here — camera frames and uploaded photos
 * never leave the browser. No image is stored or uploaded.
 */
export async function validateGatekeeperScanAction(
  rawValue: string,
): Promise<GatekeeperScanResult> {
  try {
    await requireGatekeeperActor();
  } catch {
    return {
      status: "error",
      message: "Your session has expired. Sign in again to scan ID cards.",
    };
  }

  if (typeof rawValue !== "string" || rawValue.length === 0 || rawValue.length > 2048) {
    return { status: "invalid", reason: "not_gatekeeper" };
  }

  let pathname: string;
  try {
    pathname = new URL(rawValue.trim()).pathname;
  } catch {
    return { status: "invalid", reason: "not_gatekeeper" };
  }

  const match = VERIFY_PATH_PATTERN.exec(pathname);
  if (!match) {
    return { status: "invalid", reason: "not_gatekeeper" };
  }

  const registration = await getGatekeeperRegistrationByVerifyToken(match[1]);
  if (!registration) {
    return { status: "invalid", reason: "not_found" };
  }

  return {
    status: "valid",
    registration: {
      id: registration.id,
      fullName: registration.fullName,
      registrationNumber: registration.registrationNumber,
      groupLabel: gatekeeperGroupLabels[registration.group],
      bibleStudyGroupLabel:
        registration.bibleStudyGroup !== null
          ? gatekeeperBibleStudyGroupLabel(registration.bibleStudyGroup)
          : null,
      arrivalDate: registration.arrivalDate,
    },
  };
}
