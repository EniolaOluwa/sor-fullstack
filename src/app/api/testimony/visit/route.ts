import { z } from "zod";
import { isBot, parseDevice } from "@/lib/device";
import { clientIpFromHeaders, lookupGeo } from "@/server/geo";
import { recordTestimonyVisit } from "@/server/services/testimony-analytics";

/**
 * Page-view beacon for the standalone Testimony product. Country/region/city
 * are derived from the request IP; the raw IP is never stored.
 */

const bodySchema = z.object({
  path: z.string().trim().min(1).max(300).startsWith("/"),
  visitorId: z.string().uuid(),
});

export async function POST(request: Request) {
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return new Response(null, { status: 400 });
  }

  const userAgent = request.headers.get("user-agent") ?? "";
  if (isBot(userAgent)) {
    return new Response(null, { status: 204 });
  }

  const { deviceType, os, browser } = parseDevice(userAgent);
  const geo = lookupGeo(clientIpFromHeaders(request.headers));

  try {
    await recordTestimonyVisit({
      visitorId: parsed.data.visitorId,
      path: parsed.data.path,
      deviceType,
      os,
      browser,
      userAgent,
      ...geo,
    });
  } catch {
    // Analytics must never break the page.
  }

  return new Response(null, { status: 204 });
}