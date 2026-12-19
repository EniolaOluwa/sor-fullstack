import "server-only";
import { createHash } from "node:crypto";
import {
  WEBSITE_IMAGE_FORMATS,
  WEBSITE_IMAGE_MAX_BYTES,
  WEBSITE_MEDIA_FOLDER,
} from "@/lib/cms/constants";
import { TESTIMONY_VIDEO_FOLDER } from "@/lib/testimony";

/**
 * Minimal Cloudinary integration for testimony videos — no SDK.
 *
 * Uploads go straight from the browser to Cloudinary using a short-lived
 * signature minted here (signed direct upload), so video bytes never pass
 * through this server. The upload is only recorded in our DB after the server
 * re-reads the resource from the Admin API and verifies its duration/size.
 */

const cloudName = process.env.CLOUDINARY_CLOUD_NAME ?? "";
const apiKey = process.env.CLOUDINARY_API_KEY ?? "";
const apiSecret = process.env.CLOUDINARY_API_SECRET ?? "";

export function isCloudinaryConfigured(): boolean {
  return Boolean(cloudName && apiKey && apiSecret);
}

function requireConfig() {
  if (!isCloudinaryConfigured()) {
    throw new Error(
      "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET.",
    );
  }

  return { cloudName, apiKey, apiSecret };
}

function basicAuth(): string {
  const { apiKey, apiSecret } = requireConfig();
  return `Basic ${Buffer.from(`${apiKey}:${apiSecret}`).toString("base64")}`;
}

/** Cloudinary signature: sha1 of alphabetically sorted params + API secret. */
function signParams(params: Record<string, string | number>): string {
  const { apiSecret } = requireConfig();

  const toSign = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");

  return createHash("sha1")
    .update(`${toSign}${apiSecret}`)
    .digest("hex");
}

export type UploadSignature = {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  folder: string;
  signature: string;
};

export function createUploadSignature(): UploadSignature {
  const { cloudName, apiKey } = requireConfig();
  const timestamp = Math.floor(Date.now() / 1000);
  const params = { folder: TESTIMONY_VIDEO_FOLDER, timestamp };

  return {
    cloudName,
    apiKey,
    timestamp,
    folder: TESTIMONY_VIDEO_FOLDER,
    signature: signParams(params),
  };
}

export type CloudinaryVideoResource = {
  publicId: string;
  secureUrl: string;
  durationSeconds: number | null;
  bytes: number;
  format: string;
  folder: string | null;
};

function encodePublicId(publicId: string): string {
  return publicId.split("/").map(encodeURIComponent).join("/");
}

/** Reads the uploaded video via Cloudinary's Search API (source of truth).
 *
 * The Admin "resource" endpoint for this account does not include `duration`,
 * but Search does — and it's visible immediately after upload. Retries cover
 * brief indexing/processing delays.
 */

const SEARCH_ATTEMPTS = 6;
const SEARCH_DELAY_MS = 600;

function escapeSearchValue(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

type SearchResource = {
  public_id?: string;
  secure_url?: string;
  duration?: number;
  bytes?: number;
  format?: string;
  asset_folder?: string;
  folder?: string;
};

async function searchVideoResource(
  publicId: string,
): Promise<CloudinaryVideoResource | null> {
  const { cloudName } = requireConfig();

  const expression = `resource_type:video AND public_id="${escapeSearchValue(publicId)}"`;
  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/resources/search?expression=${encodeURIComponent(expression)}&max_results=1`,
    {
      headers: { Authorization: basicAuth() },
      cache: "no-store",
    },
  );

  if (!response.ok) return null;

  const data = (await response.json()) as { resources?: SearchResource[] };
  const resource = data.resources?.[0];

  if (!resource?.public_id || !resource.secure_url) return null;

  return {
    publicId: resource.public_id,
    secureUrl: resource.secure_url,
    durationSeconds:
      typeof resource.duration === "number" ? resource.duration : null,
    bytes: typeof resource.bytes === "number" ? resource.bytes : 0,
    format: resource.format ?? "",
    folder: resource.asset_folder ?? resource.folder ?? null,
  };
}

export async function getVideoResource(
  publicId: string,
): Promise<CloudinaryVideoResource | null> {
  let lastFound: CloudinaryVideoResource | null = null;

  for (let attempt = 0; attempt < SEARCH_ATTEMPTS; attempt += 1) {
    const resource = await searchVideoResource(publicId);

    if (resource) {
      lastFound = resource;
      if (resource.durationSeconds !== null) return resource;
    }

    if (attempt < SEARCH_ATTEMPTS - 1) {
      await new Promise((resolve) => setTimeout(resolve, SEARCH_DELAY_MS));
    }
  }

  return lastFound;
}

/** Best-effort removal of a video asset (used when admin deletes a testimony). */
export async function destroyVideo(publicId: string): Promise<boolean> {
  try {
    const { cloudName } = requireConfig();
    const url = new URL(
      `https://api.cloudinary.com/v1_1/${cloudName}/resources/video/upload`,
    );
    url.searchParams.append("public_ids[]", publicId);

    const response = await fetch(url, {
      method: "DELETE",
      headers: { Authorization: basicAuth() },
      cache: "no-store",
    });

    return response.ok;
  } catch {
    return false;
  }
}

/** Poster frame (1s in) used for admin thumbnails. */
export function videoThumbnailUrl(
  publicId: string,
  width = 480,
  height = 270,
): string | null {
  if (!cloudName) return null;

  return `https://res.cloudinary.com/${cloudName}/video/upload/so_1,w_${width},h_${height},c_fill/${encodePublicId(publicId)}.jpg`;
}

/* -------------------------------------------------------------------------- */
/* Website images                                                              */
/* -------------------------------------------------------------------------- */

export type ImageUploadSignature = {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  folder: string;
  signature: string;
};

/** Short-lived signature for a signed direct image upload into our folder. */
export function createImageUploadSignature(): ImageUploadSignature {
  const { cloudName: imageCloudName, apiKey: imageApiKey } = requireConfig();
  const timestamp = Math.floor(Date.now() / 1000);
  const params = { folder: WEBSITE_MEDIA_FOLDER, timestamp };

  return {
    cloudName: imageCloudName,
    apiKey: imageApiKey,
    timestamp,
    folder: WEBSITE_MEDIA_FOLDER,
    signature: signParams(params),
  };
}

export type CloudinaryImageResource = {
  publicId: string;
  secureUrl: string;
  width: number;
  height: number;
  format: string;
  bytes: number;
  folder: string;
};

/**
 * Reads an uploaded image from Cloudinary's Admin API (the source of truth).
 * Returns null unless it is a valid image inside the website media folder.
 */
export async function getImageResource(
  publicId: string,
): Promise<CloudinaryImageResource | null> {
  if (!publicId.startsWith(`${WEBSITE_MEDIA_FOLDER}/`)) return null;

  try {
    const { cloudName: imageCloudName } = requireConfig();
    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${imageCloudName}/resources/image/upload/${encodePublicId(publicId)}`,
      { headers: { Authorization: basicAuth() }, cache: "no-store" },
    );

    if (!response.ok) return null;

    const data = (await response.json()) as {
      resource_type?: string;
      public_id?: string;
      secure_url?: string;
      width?: number;
      height?: number;
      format?: string;
      bytes?: number;
      asset_folder?: string;
      folder?: string;
    };

    if (
      data.resource_type !== "image" ||
      data.public_id !== publicId ||
      !data.secure_url
    ) {
      return null;
    }

    const width = Number(data.width ?? 0);
    const height = Number(data.height ?? 0);
    const bytes = Number(data.bytes ?? 0);
    const format = String(data.format ?? "").toLowerCase();

    if (
      width <= 0 ||
      height <= 0 ||
      bytes <= 0 ||
      bytes > WEBSITE_IMAGE_MAX_BYTES ||
      !WEBSITE_IMAGE_FORMATS.includes(format)
    ) {
      return null;
    }

    return {
      publicId: data.public_id,
      secureUrl: data.secure_url,
      width,
      height,
      format,
      bytes,
      folder: data.asset_folder ?? data.folder ?? WEBSITE_MEDIA_FOLDER,
    };
  } catch {
    return null;
  }
}

/** Best-effort removal of an image asset from Cloudinary. */
export async function destroyImage(publicId: string): Promise<boolean> {
  if (!publicId.startsWith(`${WEBSITE_MEDIA_FOLDER}/`)) return false;

  try {
    const { cloudName: imageCloudName } = requireConfig();
    const url = new URL(
      `https://api.cloudinary.com/v1_1/${imageCloudName}/resources/image/upload`,
    );
    url.searchParams.append("public_ids[]", publicId);

    const response = await fetch(url, {
      method: "DELETE",
      headers: { Authorization: basicAuth() },
      cache: "no-store",
    });

    return response.ok;
  } catch {
    return false;
  }
}