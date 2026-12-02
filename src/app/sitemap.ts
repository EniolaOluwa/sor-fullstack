import type { MetadataRoute } from "next";
import { publicAppUrl, testimonyUrl } from "@/lib/urls";
import { getActiveEvent } from "@/server/services/events";
import { listSongs } from "@/server/services/songs";

/** Public pages only — the testimony product leads, then the event companion. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = publicAppUrl();

  const entries: MetadataRoute.Sitemap = [
    {
      url: testimonyUrl(),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${base}/program`,
      changeFrequency: "daily",
      priority: 0.8,
    },
    {
      url: `${base}/songs`,
      changeFrequency: "weekly",
      priority: 0.7,
    },
  ];

  const event = await getActiveEvent();

  if (event) {
    const songs = await listSongs(event.id);

    for (const song of songs) {
      entries.push({
        url: `${base}/songs/${song.slug}`,
        changeFrequency: "weekly",
        priority: 0.6,
      });
    }
  }

  return entries;
}