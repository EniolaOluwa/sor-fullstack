import { PHOTO_BOOTH_PATH } from "../retreat-photos";
import { PAGE_ROUTES } from "./registry";

/** Standalone public pages that are not CMS page documents. */
const STANDALONE_PUBLIC_PAGE_PATHS = [PHOTO_BOOTH_PATH];

/** Public website page paths that must always remain statically prerendered. */
export const PUBLIC_PAGE_PATHS: string[] = [
  ...Object.values(PAGE_ROUTES).map((route) => route.path),
  ...STANDALONE_PUBLIC_PAGE_PATHS,
];

/** Paths warmed after a CMS publish so static output is rebuilt immediately. */
export const PUBLIC_WARM_PATHS: string[] = [
  ...PUBLIC_PAGE_PATHS,
  "/sitemap.xml",
];
