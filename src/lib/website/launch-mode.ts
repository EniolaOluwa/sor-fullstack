/**
 * Public website launch switch. Gatekeeper, the retreat forum, the CMS and
 * existing products are never gated by this flag; only the public marketing
 * pages are held behind the under-construction screen.
 */

export const PUBLIC_WEBSITE_HOLDING_PATH = "/under-construction";

const HELD_PUBLIC_WEBSITE_PATHS = new Set([
  "/",
  "/plan-a-visit",
  "/about",
  "/ministries",
  "/messages",
  "/events",
  "/giving",
]);

/**
 * Unset defaults to live in development so local work sees the website, and
 * to held in production so a deployment can never launch the site by omission.
 */
export function isPublicWebsiteLive(): boolean {
  const flag = process.env.PUBLIC_WEBSITE_LIVE?.trim().toLowerCase();
  if (flag === "true") return true;
  if (flag === "false") return false;
  return process.env.NODE_ENV !== "production";
}

export function isHeldPublicWebsitePath(pathname: string): boolean {
  const normalized =
    pathname.length > 1 && pathname.endsWith("/")
      ? pathname.slice(0, -1)
      : pathname;
  return HELD_PUBLIC_WEBSITE_PATHS.has(normalized);
}
