import type {
  GatekeeperEmailStatus,
  GatekeeperSmsStatus,
} from "@/lib/gatekeeper/constants";

export type GatekeeperDeliveryTone =
  | "success"
  | "blue"
  | "danger"
  | "neutral";

/** Shared badge tone for SMS and email delivery states. */
export function deliveryStatusTone(
  status: GatekeeperSmsStatus | GatekeeperEmailStatus | null,
): GatekeeperDeliveryTone {
  switch (status) {
    case "accepted":
      return "success";
    case "pending":
    case "sending":
      return "blue";
    case "failed":
      return "danger";
    default:
      return "neutral";
  }
}
