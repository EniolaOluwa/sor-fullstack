"use server";

import { refresh } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";
import {
  MAX_VIDEO_BYTES,
  MAX_VIDEO_SECONDS_TOLERANCE,
  TESTIMONY_VIDEO_FOLDER,
} from "@/lib/testimony";
import { requireAdmin } from "@/server/auth/guards";
import { clientIpFromHeaders } from "@/server/geo";
import { takeRateLimitToken } from "@/server/rate-limit";
import {
  createUploadSignature,
  destroyVideo,
  getVideoResource,
  isCloudinaryConfigured,
  type UploadSignature,
} from "@/server/cloudinary";
import {
  createTestimony,
  deleteTestimony,
  findTestimonyByVideoPublicId,
} from "@/server/services/testimonies";
import {
  createTestimonyProgram,
  deleteTestimonyProgram,
  getActiveTestimonyProgramById,
  renameTestimonyProgram,
  setTestimonyProgramActive,
} from "@/server/services/testimony-programs";
import {
  testimonyProgramInsertSchema,
  textTestimonyInputSchema,
  videoTestimonyInputSchema,
} from "@/server/validation";

/**
 * Public testimony submissions for the standalone product. These are
 * intentionally NOT behind `requireAdmin()` — the `/testimony` page is the
 * only writer. Every action validates input and applies a coarse IP rate limit
 * plus a honeypot field. The product is always open; there is no event gating.
 */

export type TestimonyActionResult =
  | { ok: true }
  | { ok: false; error: string; retryable?: boolean };

export type SignatureResult =
  | { ok: true; signature: UploadSignature }
  | { ok: false; error: string };

async function submitterIp(): Promise<string> {
  const headersList = await headers();
  return clientIpFromHeaders(headersList) ?? "unknown";
}

function firstIssue(error: { issues: { message: string }[] }): string {
  return error.issues[0]?.message ?? "Please check your submission.";
}

export async function submitTextTestimony(input: {
  authorName: string;
  body: string;
  programId: string;
  /** Honeypot — a real visitor never fills this. Bots get a fake success. */
  website: string;
}): Promise<TestimonyActionResult> {
  if (input.website.trim() !== "") return { ok: true };

  const ip = await submitterIp();
  if (!takeRateLimitToken(`testimony:text:${ip}`, 20)) {
    return {
      ok: false,
      error: "Too many submissions from this device — please try again later.",
    };
  }

  const parsed = textTestimonyInputSchema.safeParse({
    authorName: input.authorName,
    body: input.body,
    programId: input.programId,
  });
  if (!parsed.success) {
    return { ok: false, error: firstIssue(parsed.error) };
  }

  const program = await getActiveTestimonyProgramById(parsed.data.programId);
  if (!program) {
    return {
      ok: false,
      error: "Please choose the program where this happened.",
    };
  }

  await createTestimony({
    kind: "text",
    programId: program.id,
    authorName: parsed.data.authorName ?? null,
    body: parsed.data.body ?? null,
  });

  return { ok: true };
}

export async function requestVideoUploadSignature(): Promise<SignatureResult> {
  const ip = await submitterIp();
  if (!takeRateLimitToken(`testimony:video-sign:${ip}`, 30)) {
    return {
      ok: false,
      error: "Too many uploads from this device — please try again later.",
    };
  }

  if (!isCloudinaryConfigured()) {
    return { ok: false, error: "Video submissions are unavailable right now." };
  }

  return { ok: true, signature: createUploadSignature() };
}

export async function finalizeVideoTestimony(input: {
  authorName: string;
  publicId: string;
  programId: string;
  /** Honeypot — see submitTextTestimony. */
  website: string;
}): Promise<TestimonyActionResult> {
  if (input.website.trim() !== "") return { ok: true };

  const ip = await submitterIp();
  if (!takeRateLimitToken(`testimony:video:${ip}`, 30)) {
    return {
      ok: false,
      error: "Too many submissions from this device — please try again later.",
    };
  }

  if (!isCloudinaryConfigured()) {
    return { ok: false, error: "Video submissions are unavailable right now." };
  }

  const parsed = videoTestimonyInputSchema.safeParse({
    authorName: input.authorName,
    publicId: input.publicId,
    programId: input.programId,
  });
  if (!parsed.success) {
    return { ok: false, error: firstIssue(parsed.error) };
  }

  const program = await getActiveTestimonyProgramById(parsed.data.programId);
  if (!program) {
    return {
      ok: false,
      error: "Please choose the program where this happened.",
    };
  }

  const publicId = parsed.data.publicId;
  if (!publicId.startsWith(`${TESTIMONY_VIDEO_FOLDER}/`)) {
    return { ok: false, error: "That video doesn't belong to this page." };
  }

  // Retries after a dropped response are idempotent.
  const existing = await findTestimonyByVideoPublicId(publicId);
  if (existing) return { ok: true };

  const resource = await getVideoResource(publicId);
  if (!resource) {
    return {
      ok: false,
      retryable: true,
      error:
        "We couldn't verify the video yet — please tap Save again in a moment.",
    };
  }

  if (resource.folder && resource.folder !== TESTIMONY_VIDEO_FOLDER) {
    return { ok: false, error: "That video doesn't belong to this page." };
  }

  if (resource.bytes > MAX_VIDEO_BYTES) {
    await destroyVideo(publicId);
    return {
      ok: false,
      error: "That video is too large — please record it again.",
    };
  }

  if (resource.durationSeconds === null) {
    // Cloudinary hasn't reported a duration yet. Keep the asset — retrying the
    // save should succeed once it does.
    return {
      ok: false,
      retryable: true,
      error:
        "We couldn't verify the video yet — please tap Save again in a moment.",
    };
  }

  if (resource.durationSeconds > MAX_VIDEO_SECONDS_TOLERANCE) {
    await destroyVideo(publicId);
    return {
      ok: false,
      error: "Videos must be 2 minutes or shorter — please record it again.",
    };
  }

  await createTestimony({
    kind: "video",
    programId: program.id,
    authorName: parsed.data.authorName ?? null,
    videoUrl: resource.secureUrl,
    videoPublicId: resource.publicId,
    videoDurationSeconds: Math.round(resource.durationSeconds),
  });

  return { ok: true };
}

/* -------------------------------------------------------------------------- */
/* Admin                                                                       */
/* -------------------------------------------------------------------------- */

export async function deleteTestimonyAction(formData: FormData) {
  await requireAdmin();

  const id = formData.get("id");
  if (typeof id !== "string") throw new Error("Missing testimony id");

  const row = await deleteTestimony(id);

  if (row?.videoPublicId) {
    await destroyVideo(row.videoPublicId);
  }

  // The admin list reads uncached; refresh the client router so the deleted
  // row disappears without a manual reload.
  refresh();
}

export type TestimonyProgramFormState = {
  error: string | null;
  ok: boolean;
};

/** Add (no `id`) or rename (`id`) — consumed by useActionState in the UI. */
export async function saveTestimonyProgramAction(
  _prevState: TestimonyProgramFormState,
  formData: FormData,
): Promise<TestimonyProgramFormState> {
  await requireAdmin();

  const rawId = formData.get("id");
  let id: string | null = null;

  if (typeof rawId === "string" && rawId.trim() !== "") {
    const parsedId = z.string().uuid().safeParse(rawId);
    if (!parsedId.success) return { error: "Invalid program.", ok: false };
    id = parsedId.data;
  }

  const parsed = testimonyProgramInsertSchema
    .pick({ name: true })
    .safeParse({ name: formData.get("name") });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Enter a program name.",
      ok: false,
    };
  }

  const result = id
    ? await renameTestimonyProgram(id, parsed.data.name)
    : await createTestimonyProgram(parsed.data.name);

  return result.ok
    ? { error: null, ok: true }
    : { error: result.error, ok: false };
}

export async function toggleTestimonyProgramAction(formData: FormData) {
  await requireAdmin();

  const id = z.string().uuid().parse(formData.get("id"));
  const nextIsActive = formData.get("nextIsActive") === "true";

  await setTestimonyProgramActive(id, nextIsActive);
}

export async function deleteTestimonyProgramAction(formData: FormData) {
  await requireAdmin();

  const id = z.string().uuid().parse(formData.get("id"));
  await deleteTestimonyProgram(id);
}