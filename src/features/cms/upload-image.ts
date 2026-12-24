"use client";

import type { WebsiteMediaItem } from "@/lib/website/media";
import {
  finalizeImageUploadAction,
  requestImageUploadSignatureAction,
} from "./actions/media";

const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
];

export type UploadImageResult =
  | { ok: true; media: WebsiteMediaItem }
  | { ok: false; error: string };

/**
 * Signed direct upload to Cloudinary, followed by server-side verification and
 * a `website_media` record. Only the verified public ID is trusted by the
 * server; the browser never records a URL directly.
 */
export async function uploadWebsiteImage(
  file: File,
): Promise<UploadImageResult> {
  if (!ALLOWED_TYPES.includes(file.type)) {
    return {
      ok: false,
      error: "Use a JPEG, PNG, WebP or AVIF image.",
    };
  }
  if (file.size > MAX_BYTES) {
    return { ok: false, error: "Images must be 10 MB or smaller." };
  }

  const signatureResult = await requestImageUploadSignatureAction();
  if (!signatureResult.ok) return signatureResult;
  const { signature } = signatureResult;

  const body = new FormData();
  body.append("file", file);
  body.append("api_key", signature.apiKey);
  body.append("timestamp", String(signature.timestamp));
  body.append("folder", signature.folder);
  body.append("signature", signature.signature);

  let uploadResponse: Response;
  try {
    uploadResponse = await fetch(
      `https://api.cloudinary.com/v1_1/${signature.cloudName}/image/upload`,
      { method: "POST", body },
    );
  } catch {
    return {
      ok: false,
      error: "Could not reach Cloudinary. Check your connection and try again.",
    };
  }

  const uploaded = (await uploadResponse.json().catch(() => ({}))) as {
    public_id?: string;
    error?: { message?: string };
  };

  if (!uploadResponse.ok || typeof uploaded.public_id !== "string") {
    return {
      ok: false,
      error: uploaded.error?.message ?? "Cloudinary upload failed.",
    };
  }

  return finalizeImageUploadAction({ publicId: uploaded.public_id });
}
