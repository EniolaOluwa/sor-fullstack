"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { WEBSITE_MEDIA_FOLDER } from "@/lib/cms/constants";
import type { WebsiteMediaItem } from "@/lib/website/media";
import {
  createImageUploadSignature,
  getImageResource,
  isCloudinaryConfigured,
  type ImageUploadSignature,
} from "@/server/cloudinary";
import { requireCmsUser } from "@/server/cms/guards";
import {
  deleteWebsiteMedia,
  recordVerifiedWebsiteImage,
  updateWebsiteMediaAlt,
} from "@/server/services/website-media";

export type ImageSignatureResult =
  | { ok: true; signature: ImageUploadSignature }
  | { ok: false; error: string };

export async function requestImageUploadSignatureAction(): Promise<ImageSignatureResult> {
  try {
    await requireCmsUser();
  } catch {
    return { ok: false, error: "Your session has expired. Sign in again." };
  }

  if (!isCloudinaryConfigured()) {
    return { ok: false, error: "Cloudinary is not configured on the server." };
  }

  return { ok: true, signature: createImageUploadSignature() };
}

export type FinalizeImageResult =
  | { ok: true; media: WebsiteMediaItem }
  | { ok: false; error: string };

export async function finalizeImageUploadAction(input: {
  publicId: string;
}): Promise<FinalizeImageResult> {
  let user;
  try {
    user = await requireCmsUser();
  } catch {
    return { ok: false, error: "Your session has expired. Sign in again." };
  }

  const parsed = z
    .object({
      publicId: z
        .string()
        .trim()
        .min(1)
        .max(300)
        .refine(
          (value) =>
            value.startsWith(`${WEBSITE_MEDIA_FOLDER}/`) &&
            !value.includes(".."),
          "Invalid upload reference",
        ),
    })
    .safeParse(input);

  if (!parsed.success) {
    return { ok: false, error: "Invalid upload reference." };
  }

  const resource = await getImageResource(parsed.data.publicId);
  if (!resource) {
    return {
      ok: false,
      error:
        "Cloudinary could not verify that image. Use a JPEG, PNG, WebP or AVIF file under 10 MB.",
    };
  }

  try {
    const media = await recordVerifiedWebsiteImage({
      ...resource,
      createdBy: user.id,
    });
    refresh();
    return { ok: true, media };
  } catch (error) {
    console.error("Could not record website image:", error);
    return { ok: false, error: "Could not save the uploaded image record." };
  }
}

export type MediaMutationResult =
  | { ok: true }
  | { ok: false; error: string };

export async function updateMediaAltAction(input: {
  id: string;
  alt: string;
}): Promise<MediaMutationResult> {
  try {
    await requireCmsUser();
  } catch {
    return { ok: false, error: "Your session has expired. Sign in again." };
  }

  const parsed = z
    .object({
      id: z.string().uuid(),
      alt: z.string().trim().max(240, "Keep alt text under 240 characters"),
    })
    .safeParse(input);

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid alt text.",
    };
  }

  const item = await updateWebsiteMediaAlt(parsed.data.id, parsed.data.alt);
  if (!item) return { ok: false, error: "That image no longer exists." };

  refresh();
  return { ok: true };
}

export async function deleteMediaAction(input: {
  id: string;
}): Promise<MediaMutationResult> {
  try {
    await requireCmsUser();
  } catch {
    return { ok: false, error: "Your session has expired. Sign in again." };
  }

  const parsed = z.object({ id: z.string().uuid() }).safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid image." };

  const result = await deleteWebsiteMedia(parsed.data.id);
  if (result.ok) {
    refresh();
  }
  return result;
}
