/*
 * Gatekeeper PWA service worker.
 *
 * Privacy rule: only the data-free offline fallback, its static build assets
 * and app icons are cached. Dashboard HTML, RSC payloads, server actions, CSV
 * exports, card pages and verification responses are never cached.
 */
const CACHE_NAME = "gatekeeper-shell-v2";
const OFFLINE_URL = "/gatekeeper/offline";
const SCOPE_PATH = "/gatekeeper";
const STATIC_PREFIXES = ["/_next/static/", "/gatekeeper/icons/"];

function isInScope(url) {
  return (
    url.origin === self.location.origin &&
    (url.pathname === SCOPE_PATH || url.pathname.startsWith(`${SCOPE_PATH}/`))
  );
}

function isStaticAsset(url) {
  return STATIC_PREFIXES.some((prefix) => url.pathname.startsWith(prefix));
}

async function cacheStatic(cache, rawUrl) {
  try {
    const url = new URL(rawUrl, self.location.origin);
    if (url.origin !== self.location.origin) return null;

    const response = await fetch(url.href, { cache: "reload" });
    if (!response.ok) return null;

    const contentType = response.headers.get("content-type") || "";
    if (contentType.includes("text/css")) {
      const css = await response.clone().text();
      const nested = [];
      for (const match of css.matchAll(/url\((['"]?)([^)'"]+)\1\)/g)) {
        const ref = match[2];
        if (!ref || ref.startsWith("data:")) continue;
        const resolved = new URL(ref, url);
        if (resolved.origin === self.location.origin) nested.push(resolved.href);
      }
      await Promise.all(nested.map((href) => cacheStatic(cache, href)));
    }

    await cache.put(url.href, response.clone());
    return response;
  } catch {
    return null;
  }
}

async function precacheOfflineShell() {
  const cache = await caches.open(CACHE_NAME);
  const page = await cacheStatic(cache, OFFLINE_URL);
  if (!page) return;

  const html = await page.clone().text();
  const assets = new Set();
  for (const match of html.matchAll(/(?:href|src)="(\/_next\/static\/[^"#?]+)"/g)) {
    assets.add(match[1]);
  }

  await Promise.all([...assets].map((href) => cacheStatic(cache, href)));
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    precacheOfflineShell()
      .catch(() => undefined)
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (key) =>
                key.startsWith("gatekeeper-shell-") && key !== CACHE_NAME,
            )
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (!isInScope(url)) return;

  // Cached static build assets and icons are safe to serve offline.
  if (isStaticAsset(url)) {
    event.respondWith(
      caches.match(request).then((cached) => cached || fetch(request)),
    );
    return;
  }

  // Network-only navigations with a data-free offline fallback. Every
  // protected page, card link and verification page stays uncached.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(async () => {
        const cached = await caches.match(OFFLINE_URL);
        return (
          cached ||
          new Response("You are offline. Reconnect to use Gatekeeper.", {
            status: 503,
            headers: { "Content-Type": "text/plain; charset=utf-8" },
          })
        );
      }),
    );
  }
});
