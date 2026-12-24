import { NextResponse, type NextRequest } from "next/server";
import {
  CMS_INTERNAL_BASE,
  CMS_SESSION_COOKIE_NAME,
  normalizeCmsSlug,
} from "@/lib/cms/constants";
import {
  isHeldPublicWebsitePath,
  isPublicWebsiteLive,
  PUBLIC_WEBSITE_HOLDING_PATH,
} from "@/lib/website/launch-mode";
import { SESSION_COOKIE_NAME } from "@/server/auth/constants";
import { GATEKEEPER_SESSION_COOKIE_NAME } from "@/server/gatekeeper/constants";

/**
 * Proxy responsibilities:
 * 1. Optimistic redirect for the Sound of Revival / Testimony admin areas
 *    (unchanged — real authorization lives in their layouts and actions).
 * 2. Rewrite the secret website-CMS path (`CMS_PATH`) to the internal `/cms`
 *    tree while returning 404 for direct requests to `/cms`.
 * 3. Keep the CMS out of search/AEO: noindex response headers, no-referrer and
 *    no-store on every CMS response. Authentication is still enforced in the
 *    CMS layout and in every server action.
 * 4. Hold the public marketing pages behind the under-construction screen while
 *    `PUBLIC_WEBSITE_LIVE` is off. Gatekeeper, forum, Testimony, admin, APIs and
 *    the secret CMS path are deliberately untouched.
 */

const CMS_HEADERS: Record<string, string> = {
  "X-Robots-Tag": "noindex, nofollow, noarchive, nosnippet, noimageindex",
  "Referrer-Policy": "no-referrer",
  "Cache-Control": "private, no-store, max-age=0",
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
};

function withCmsHeaders(response: NextResponse): NextResponse {
  for (const [key, value] of Object.entries(CMS_HEADERS)) {
    response.headers.set(key, value);
  }
  return response;
}

function notFoundResponse(): NextResponse {
  return new NextResponse("Not found", {
    status: 404,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow, noarchive",
    },
  });
}

function withHoldingHeaders(response: NextResponse): NextResponse {
  response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  return response;
}

function withGatekeeperHeaders(
  response: NextResponse,
  privateResponse: boolean,
): NextResponse {
  response.headers.set(
    "X-Robots-Tag",
    "noindex, nofollow, noarchive, nosnippet, noimageindex",
  );
  response.headers.set("Referrer-Policy", "no-referrer");
  response.headers.set("X-Content-Type-Options", "nosniff");

  if (privateResponse) {
    response.headers.set("Cache-Control", "private, no-store, max-age=0");
    response.headers.set("X-Frame-Options", "DENY");
  }

  return response;
}

function isGatekeeperPath(pathname: string): boolean {
  return pathname === "/gatekeeper" || pathname.startsWith("/gatekeeper/");
}

function isGatekeeperPublicPath(pathname: string): boolean {
  return (
    pathname === "/gatekeeper/login" ||
    pathname === "/gatekeeper/register" ||
    pathname === "/gatekeeper/register/qr" ||
    pathname === "/gatekeeper/offline" ||
    pathname.startsWith("/gatekeeper/card/") ||
    pathname.startsWith("/gatekeeper/verify/")
  );
}

function isGatekeeperPrivateResponse(pathname: string): boolean {
  return (
    pathname.startsWith("/gatekeeper/card/") ||
    pathname.startsWith("/gatekeeper/verify/") ||
    pathname === "/gatekeeper/login" ||
    !isGatekeeperPublicPath(pathname)
  );
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // --- Existing SOR / Testimony admin optimistic guard ---------------------
  const isAdminArea =
    pathname === "/admin" ||
    pathname.startsWith("/admin/") ||
    pathname === "/testimony/admin" ||
    pathname.startsWith("/testimony/admin/");

  if (isAdminArea) {
    const isLoginPage = pathname === "/admin/login";
    const hasSessionCookie = request.cookies.has(SESSION_COOKIE_NAME);

    if (!isLoginPage && !hasSessionCookie) {
      const url = request.nextUrl.clone();
      url.pathname = "/admin/login";
      url.search = "";
      return NextResponse.redirect(url);
    }

    return NextResponse.next();
  }

  // --- Gatekeeper portal + public card/verification pages ------------------
  if (isGatekeeperPath(pathname)) {
    const privateResponse = isGatekeeperPrivateResponse(pathname);

    if (isGatekeeperPublicPath(pathname)) {
      return withGatekeeperHeaders(NextResponse.next(), privateResponse);
    }

    const hasGatekeeperSession =
      request.cookies.has(SESSION_COOKIE_NAME) ||
      request.cookies.has(GATEKEEPER_SESSION_COOKIE_NAME);

    if (!hasGatekeeperSession) {
      const url = request.nextUrl.clone();
      url.pathname = "/gatekeeper/login";
      url.search = "";
      return withGatekeeperHeaders(NextResponse.redirect(url), true);
    }

    return withGatekeeperHeaders(NextResponse.next(), privateResponse);
  }

  // --- Internal CMS route is never reachable directly ----------------------
  if (
    pathname === CMS_INTERNAL_BASE ||
    pathname.startsWith(`${CMS_INTERNAL_BASE}/`)
  ) {
    return notFoundResponse();
  }

  // --- Secret CMS entry path ------------------------------------------------
  // Resolve the CMS before the launch switch so a secret CMS slug can never be
  // shadowed, even if it happens to match a public website path.
  const slug = normalizeCmsSlug(process.env.CMS_PATH);
  if (slug) {
    const base = `/${slug}`;
    const isCmsPath = pathname === base || pathname.startsWith(`${base}/`);

    if (isCmsPath) {
      const subpath = pathname.slice(base.length) || "/";
      const isLogin = subpath === "/login" || subpath === "/login/";
      const hasCmsCookie = request.cookies.has(CMS_SESSION_COOKIE_NAME);

      if (!isLogin && !hasCmsCookie) {
        const url = request.nextUrl.clone();
        url.pathname = `${base}/login`;
        url.search = "";
        return withCmsHeaders(NextResponse.redirect(url));
      }

      const rewriteUrl = request.nextUrl.clone();
      rewriteUrl.pathname =
        subpath === "/" || subpath === ""
          ? CMS_INTERNAL_BASE
          : `${CMS_INTERNAL_BASE}${subpath}`;

      return withCmsHeaders(NextResponse.rewrite(rewriteUrl));
    }
  }

  // --- Public website launch switch ----------------------------------------
  if (!isPublicWebsiteLive() && isHeldPublicWebsitePath(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = PUBLIC_WEBSITE_HOLDING_PATH;
    url.search = "";
    return withHoldingHeaders(NextResponse.rewrite(url));
  }

  return NextResponse.next();
}

export const config = {
  // Run on page-like paths only: skip API routes, Next internals and any path
  // with a file extension (static assets, images, sitemap.xml, robots.txt).
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
