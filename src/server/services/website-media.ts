import "server-only";
import { desc, eq } from "drizzle-orm";
import type { WebsiteMediaItem } from "@/lib/website/media";
import { destroyImage } from "@/server/cloudinary";
import { db } from "../db/client";
import {
  cmsUsers,
  websiteContent,
  websiteMedia,
  websiteRevisions,
} from "../db/schema";

export type { WebsiteMediaItem };

const mediaColumns = {
  id: websiteMedia.id,
  publicId: websiteMedia.publicId,
  secureUrl: websiteMedia.secureUrl,
  width: websiteMedia.width,
  height: websiteMedia.height,
  format: websiteMedia.format,
  bytes: websiteMedia.bytes,
  alt: websiteMedia.alt,
  folder: websiteMedia.folder,
  createdAt: websiteMedia.createdAt,
  createdByName: cmsUsers.name,
};

function serializeMedia(row: {
  id: string;
  publicId: string;
  secureUrl: string;
  width: number;
  height: number;
  format: string;
  bytes: number;
  alt: string;
  folder: string;
  createdAt: Date;
  createdByName: string | null;
}): WebsiteMediaItem {
  return { ...row, createdAt: row.createdAt.toISOString() };
}

export async function listWebsiteMedia(): Promise<WebsiteMediaItem[]> {
  const rows = await db
    .select(mediaColumns)
    .from(websiteMedia)
    .leftJoin(cmsUsers, eq(websiteMedia.createdBy, cmsUsers.id))
    .orderBy(desc(websiteMedia.createdAt));
  return rows.map(serializeMedia);
}

export async function getWebsiteMediaById(
  id: string,
): Promise<WebsiteMediaItem | null> {
  const [row] = await db
    .select(mediaColumns)
    .from(websiteMedia)
    .leftJoin(cmsUsers, eq(websiteMedia.createdBy, cmsUsers.id))
    .where(eq(websiteMedia.id, id))
    .limit(1);
  return row ? serializeMedia(row) : null;
}

/** Records an image already verified through Cloudinary's Admin API. */
export async function recordVerifiedWebsiteImage(input: {
  publicId: string;
  secureUrl: string;
  width: number;
  height: number;
  format: string;
  bytes: number;
  folder: string;
  alt?: string;
  createdBy: string;
}): Promise<WebsiteMediaItem> {
  const [upserted] = await db
    .insert(websiteMedia)
    .values({
      publicId: input.publicId,
      secureUrl: input.secureUrl,
      width: input.width,
      height: input.height,
      format: input.format,
      bytes: input.bytes,
      folder: input.folder,
      alt: input.alt ?? "",
      createdBy: input.createdBy,
    })
    .onConflictDoUpdate({
      target: websiteMedia.publicId,
      set: {
        secureUrl: input.secureUrl,
        width: input.width,
        height: input.height,
        format: input.format,
        bytes: input.bytes,
        folder: input.folder,
      },
    })
    .returning({ id: websiteMedia.id });

  const item = await getWebsiteMediaById(upserted.id);
  if (!item) throw new Error("Could not load the saved media record.");
  return item;
}

export async function updateWebsiteMediaAlt(
  id: string,
  alt: string,
): Promise<WebsiteMediaItem | null> {
  const [row] = await db
    .update(websiteMedia)
    .set({ alt: alt.trim().slice(0, 240) })
    .where(eq(websiteMedia.id, id))
    .returning({ id: websiteMedia.id });
  if (!row) return null;
  return getWebsiteMediaById(row.id);
}

function contentReferencesPublicId(
  content: unknown,
  publicId: string,
): boolean {
  try {
    return JSON.stringify(content).includes(publicId);
  } catch {
    return false;
  }
}

export async function deleteWebsiteMedia(
  id: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const [media] = await db
    .select()
    .from(websiteMedia)
    .where(eq(websiteMedia.id, id))
    .limit(1);

  if (!media) return { ok: false, error: "That image no longer exists." };

  const [docs, revisions] = await Promise.all([
    db.select({ content: websiteContent.content }).from(websiteContent),
    db.select({ content: websiteRevisions.content }).from(websiteRevisions),
  ]);

  const usedInCurrent = docs.some((doc) =>
    contentReferencesPublicId(doc.content, media.publicId),
  );
  const usedInHistory = revisions.some((revision) =>
    contentReferencesPublicId(revision.content, media.publicId),
  );

  if (usedInCurrent || usedInHistory) {
    return {
      ok: false,
      error: usedInCurrent
        ? "This image is still used in live website content. Replace it there before deleting it."
        : "This image is referenced by a saved revision. Restore/overwrite that content first or keep the image.",
    };
  }

  const destroyed = await destroyImage(media.publicId);
  if (!destroyed) {
    return {
      ok: false,
      error: "Cloudinary could not delete this image right now. Please try again.",
    };
  }

  await db.delete(websiteMedia).where(eq(websiteMedia.id, id));
  return { ok: true };
}
