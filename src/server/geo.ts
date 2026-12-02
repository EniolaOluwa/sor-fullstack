import "server-only";
import geoip from "geoip-lite";

/**
 * IP → coarse location for first-party analytics. Runs fully offline with the
 * MaxMind data bundled in `geoip-lite` — no third-party geolocation API.
 * Only the derived country/region/city are persisted; the raw IP is discarded.
 */

export type GeoInfo = {
  country: string | null;
  region: string | null;
  city: string | null;
};

const EMPTY: GeoInfo = { country: null, region: null, city: null };

/**
 * Client IP from proxy headers. Dokploy's Traefik sets `x-forwarded-for`;
 * `x-real-ip` and `cf-connecting-ip` cover other common fronting proxies.
 */
export function clientIpFromHeaders(headers: Headers): string | null {
  const forwarded = headers.get("x-forwarded-for");
  const first = forwarded?.split(",")[0]?.trim();

  return (
    first ||
    headers.get("x-real-ip")?.trim() ||
    headers.get("cf-connecting-ip")?.trim() ||
    null
  );
}

function normalizeIp(raw: string): string {
  let ip = raw.trim();

  // IPv4 with a trailing port, e.g. "1.2.3.4:5678".
  const ipv4WithPort = ip.match(/^(\d{1,3}(?:\.\d{1,3}){3}):\d+$/);
  if (ipv4WithPort) ip = ipv4WithPort[1];

  // IPv6-mapped IPv4, e.g. "::ffff:1.2.3.4".
  if (ip.startsWith("::ffff:")) ip = ip.slice(7);

  return ip;
}

export function lookupGeo(ip: string | null): GeoInfo {
  if (!ip) return EMPTY;

  const clean = normalizeIp(ip);
  if (!clean || clean === "127.0.0.1" || clean === "::1" || clean === "localhost") {
    return EMPTY;
  }

  try {
    const geo = geoip.lookup(clean);
    if (!geo) return EMPTY;

    return {
      country: geo.country || null,
      region: geo.region || null,
      city: geo.city || null,
    };
  } catch {
    // Geolocation must never break tracking.
    return EMPTY;
  }
}