/**
 * Shared formatting helpers. Pure functions — safe on server and client.
 */

const EVENT_TIME_ZONE = "Africa/Lagos";

export function formatEventDate(date: Date | null): string | null {
  if (!date) return null;

  return new Intl.DateTimeFormat("en-NG", {
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "numeric",
    minute: "2-digit",
    timeZone: EVENT_TIME_ZONE,
  }).format(date);
}

/** Compact admin timestamp, e.g. "2 Dec, 7:41 pm". */
export function formatDateTimeShort(date: Date): string {
  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    timeZone: EVENT_TIME_ZONE,
  }).format(date);
}
