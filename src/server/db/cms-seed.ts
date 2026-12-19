import "./load-env";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { hash } from "bcryptjs";
import { eq } from "drizzle-orm";
import { db, sql } from "./client";
import { cmsUsers, websiteContent, websiteMedia, websiteRevisions } from "./schema";
import { WEBSITE_DOCS, WEBSITE_DOC_KEYS } from "../../lib/website/registry";
import { websiteDocSchemas, type WebsiteDocKey } from "../../lib/website/schema";
import { WEBSITE_MEDIA_FOLDER } from "../../lib/cms/constants";

const SEED_FOLDER = `${WEBSITE_MEDIA_FOLDER}/seed`;

const SEED_IMAGE_FILES = [
  "hero.jpg",
  "visit-friends.jpg",
  "visit-joy.jpg",
  "visit-study.jpg",
  "message-poster.jpg",
  "invite-main.jpg",
  "invite-community.jpg",
  "card-prayer.jpg",
  "card-sunday.jpg",
  "card-testimony.jpg",
];

type SeedMedia = {
  publicId: string;
  secureUrl: string;
};

function cloudinaryConfig() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME ?? "";
  const apiKey = process.env.CLOUDINARY_API_KEY ?? "";
  const apiSecret = process.env.CLOUDINARY_API_SECRET ?? "";
  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET before running yarn cms:seed.",
    );
  }
  return { cloudName, apiKey, apiSecret };
}

function signCloudinaryParams(
  params: Record<string, string | number>,
  apiSecret: string,
): string {
  const toSign = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");
  return createHash("sha1").update(`${toSign}${apiSecret}`).digest("hex");
}

async function uploadSeedImage(
  file: string,
  createdBy: string | null,
): Promise<SeedMedia> {
  const { cloudName, apiKey, apiSecret } = cloudinaryConfig();
  const filePath = path.join(process.cwd(), "public", "site", file);
  const publicIdName = file.replace(/\.[^.]+$/, "");
  const timestamp = Math.floor(Date.now() / 1000);
  const params = {
    folder: SEED_FOLDER,
    overwrite: "true",
    public_id: publicIdName,
    timestamp,
  };
  const signature = signCloudinaryParams(params, apiSecret);

  const bytes = await readFile(filePath);
  const form = new FormData();
  form.append(
    "file",
    new Blob([bytes], { type: "image/jpeg" }),
    path.basename(filePath),
  );
  form.append("api_key", apiKey);
  form.append("timestamp", String(timestamp));
  form.append("public_id", publicIdName);
  form.append("folder", SEED_FOLDER);
  form.append("overwrite", "true");
  form.append("signature", signature);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    { method: "POST", body: form },
  );
  const data = (await response.json()) as {
    public_id?: string;
    secure_url?: string;
    width?: number;
    height?: number;
    format?: string;
    bytes?: number;
    asset_folder?: string;
    folder?: string;
    error?: { message?: string };
  };

  if (!response.ok || !data.public_id || !data.secure_url) {
    throw new Error(
      `Cloudinary upload failed for ${file}: ${data.error?.message ?? response.statusText}`,
    );
  }

  if (!data.public_id.startsWith(`${SEED_FOLDER}/`)) {
    throw new Error(`Unexpected Cloudinary public id for ${file}: ${data.public_id}`);
  }

  await db
    .insert(websiteMedia)
    .values({
      publicId: data.public_id,
      secureUrl: data.secure_url,
      width: Number(data.width ?? 0),
      height: Number(data.height ?? 0),
      format: String(data.format ?? "").toLowerCase(),
      bytes: Number(data.bytes ?? bytes.byteLength),
      alt: "",
      folder: data.asset_folder ?? data.folder ?? SEED_FOLDER,
      createdBy,
    })
    .onConflictDoUpdate({
      target: websiteMedia.publicId,
      set: {
        secureUrl: data.secure_url,
        width: Number(data.width ?? 0),
        height: Number(data.height ?? 0),
        format: String(data.format ?? "").toLowerCase(),
        bytes: Number(data.bytes ?? bytes.byteLength),
        folder: data.asset_folder ?? data.folder ?? SEED_FOLDER,
      },
    });

  return { publicId: data.public_id, secureUrl: data.secure_url };
}

function replaceSeedImages(
  value: unknown,
  media: Map<string, SeedMedia>,
): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => replaceSeedImages(item, media));
  }
  if (value && typeof value === "object") {
    const obj = value as Record<string, unknown>;
    if (
      typeof obj.src === "string" &&
      typeof obj.alt === "string" &&
      obj.src.startsWith("/site/")
    ) {
      const uploaded = media.get(obj.src);
      if (uploaded) {
        return {
          ...obj,
          src: uploaded.secureUrl,
          publicId: uploaded.publicId,
        };
      }
    }
    return Object.fromEntries(
      Object.entries(obj).map(([key, item]) => [
        key,
        replaceSeedImages(item, media),
      ]),
    );
  }
  return value;
}

async function seedOwner(): Promise<{ id: string | null; email: string | null }> {
  const email = process.env.CMS_OWNER_EMAIL?.trim().toLowerCase();
  const password = process.env.CMS_OWNER_PASSWORD;
  const name = process.env.CMS_OWNER_NAME?.trim() || "Website Admin";

  if (!email || !password) {
    console.warn(
      "⚠ CMS_OWNER_EMAIL / CMS_OWNER_PASSWORD not set — skipping CMS owner seed.",
    );
    return { id: null, email: null };
  }

  if (password.length < 8) {
    throw new Error("CMS_OWNER_PASSWORD must be at least 8 characters.");
  }

  const [existing] = await db
    .select({ id: cmsUsers.id })
    .from(cmsUsers)
    .where(eq(cmsUsers.email, email))
    .limit(1);

  if (existing) {
    await db
      .update(cmsUsers)
      .set({ name, role: "owner", isActive: true, updatedAt: new Date() })
      .where(eq(cmsUsers.id, existing.id));
    console.log(`✔ CMS owner ready: ${email} (existing account, password unchanged)`);
    return { id: existing.id, email };
  }

  const passwordHash = await hash(password, 12);
  const [created] = await db
    .insert(cmsUsers)
    .values({ email, name, passwordHash, role: "owner" })
    .returning({ id: cmsUsers.id });

  console.log(`✔ CMS owner created: ${email}`);
  return { id: created.id, email };
}

async function main() {
  const owner = await seedOwner();

  console.log("→ Uploading current placeholder images to Cloudinary…");
  const mediaByPublicPath = new Map<string, SeedMedia>();
  for (const file of SEED_IMAGE_FILES) {
    const uploaded = await uploadSeedImage(file, owner.id);
    mediaByPublicPath.set(`/site/${file}`, uploaded);
    console.log(`  ✔ ${file} → ${uploaded.publicId}`);
  }

  const now = new Date();

  for (const key of WEBSITE_DOC_KEYS as readonly WebsiteDocKey[]) {
    const definition = WEBSITE_DOCS[key];
    const [existing] = await db
      .select({ key: websiteContent.key })
      .from(websiteContent)
      .where(eq(websiteContent.key, key))
      .limit(1);

    if (existing) {
      console.log(`• ${definition.label}: already seeded — keeping CMS content`);
      continue;
    }

    const withImages =
      key === "settings"
        ? definition.defaultContent
        : replaceSeedImages(definition.defaultContent, mediaByPublicPath);

    const parsed = websiteDocSchemas[key].safeParse(withImages);
    if (!parsed.success) {
      throw new Error(
        `Default content for "${key}" does not match its schema: ${parsed.error.issues[0]?.message}`,
      );
    }

    await db.transaction(async (tx) => {
      await tx.insert(websiteContent).values({
        key,
        content: parsed.data,
        createdAt: now,
        updatedAt: now,
        updatedBy: owner.id,
      });
      await tx.insert(websiteRevisions).values({
        pageKey: key,
        content: parsed.data,
        createdBy: owner.id,
        createdAt: now,
      });
    });

    console.log(`✔ Seeded ${definition.label}`);
  }

  const secretsPath = process.env.CMS_PATH?.trim();
  console.log("\nDone.");
  console.log(`CMS entry path: ${secretsPath ? `/${secretsPath}` : "(CMS_PATH not set)"}`);
  if (owner.email) console.log(`CMS owner: ${owner.email}`);
}

main()
  .catch((error) => {
    console.error("✖ CMS seed failed:", error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await sql.end();
  });
