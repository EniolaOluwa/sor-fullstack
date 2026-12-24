/**
 * Shared with the proxy, which cannot import server-only modules. The cookie
 * name lives in its own dependency-free file.
 */
export const GATEKEEPER_SESSION_COOKIE_NAME = "gatekeeper_session";
export const GATEKEEPER_SESSION_TTL_SECONDS = 12 * 60 * 60;
