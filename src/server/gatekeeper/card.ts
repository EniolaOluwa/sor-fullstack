import "server-only";
import QRCode from "qrcode";
import type { GatekeeperCardData } from "@/lib/gatekeeper/card";
import { GATEKEEPER_THEME } from "@/lib/gatekeeper/constants";
import {
  gatekeeperCardUrl,
  gatekeeperVerifyUrl,
} from "@/lib/gatekeeper/urls";
import type { GatekeeperRegistration } from "../services/gatekeeper";

type CardRegistration = Pick<
  GatekeeperRegistration,
  | "fullName"
  | "registrationNumber"
  | "bibleStudyGroup"
  | "cardToken"
  | "verifyToken"
>;

/** Builds the card view model and the QR that points at public verification. */
export async function buildGatekeeperCardData(
  registration: CardRegistration,
): Promise<GatekeeperCardData> {
  const verifyUrl = gatekeeperVerifyUrl(registration.verifyToken);
  const qrDataUrl = await QRCode.toDataURL(verifyUrl, {
    errorCorrectionLevel: "M",
    margin: 2,
    width: 480,
  });

  return {
    fullName: registration.fullName,
    registrationNumber: registration.registrationNumber,
    bibleStudyGroup: registration.bibleStudyGroup,
    theme: GATEKEEPER_THEME,
    qrDataUrl,
    cardUrl: gatekeeperCardUrl(registration.cardToken),
    verifyUrl,
  };
}
