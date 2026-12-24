/**
 * Constants and path helpers for the hidden website CMS.
 *
 * Server/proxy only for the helpers below — never import `cmsBasePath` or
 * `cmsPath` into a client component. Client code receives the public base path
 * as a prop from the CMS layout.
 */

export const CMS_SESSION_COOKIE_NAME = "dlcf_cms_session";

/** CMS sessions expire after two hours without activity (sliding window). */
export const CMS_SESSION_TTL_SECONDS = 2 * 60 * 60;

/** Internal (rewritten) route base. Direct requests to this path return 404. */
export const CMS_INTERNAL_BASE = "/cms";

export const CMS_PATH_PATTERN = /^[A-Za-z0-9_-]{8,64}$/;

/** Cloudinary folder for all website images (seed + CMS uploads). */
export const WEBSITE_MEDIA_FOLDER = "dlcf-website";

export const WEBSITE_IMAGE_MAX_BYTES = 10 * 1024 * 1024;

export const WEBSITE_IMAGE_FORMATS = ["jpg", "jpeg", "png", "webp", "avif"];

export function normalizeCmsSlug(
  raw: string | undefined | null,
): string | null {
  const value = raw?.trim() ?? "";
  return CMS_PATH_PATTERN.test(value) ? value : null;
}

/** Public secret base path, or "" when the CMS is disabled/unconfigured. */
export function cmsBasePath(): string {
  const slug = normalizeCmsSlug(process.env.CMS_PATH);
  return slug ? `/${slug}` : "";
}

/** Build an external URL on the secret CMS path from an internal subpath. */
export function cmsPath(subpath = ""): string {
  const base = cmsBasePath();
  const clean = subpath.replace(/^\/+/, "");
  if (!base) return "/";
  return clean ? `${base}/${clean}` : base;
}
