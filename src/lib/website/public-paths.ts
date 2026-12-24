import { PAGE_ROUTES } from "./registry";

/** Public website page paths that must always remain statically prerendered. */
export const PUBLIC_PAGE_PATHS: string[] = Object.values(PAGE_ROUTES).map(
  (route) => route.path,
);

/** Paths warmed after a CMS publish so static output is rebuilt immediately. */
export const PUBLIC_WARM_PATHS: string[] = [
  ...PUBLIC_PAGE_PATHS,
  "/sitemap.xml",
];
