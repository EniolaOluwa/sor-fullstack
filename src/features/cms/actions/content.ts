"use server";

import { refresh, revalidatePath, updateTag } from "next/cache";
import { after } from "next/server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { cmsPath } from "@/lib/cms/constants";
import { publicAppUrl } from "@/lib/urls";
import {
  PUBLIC_PAGE_PATHS,
  PUBLIC_WARM_PATHS,
} from "@/lib/website/public-paths";
import { isWebsiteDocKey, type WebsiteDocKey } from "@/lib/website/schema";
import { requireCmsUser } from "@/server/cms/guards";
import {
  restoreWebsiteRevision,
  saveWebsiteDoc,
  WEBSITE_CONTENT_TAG,
} from "@/server/services/website-content";

/**
 * Invalidates all cached website content immediately (read-your-own-writes for
 * static pages) and then warms every public page in the background so the
 * static cache is rebuilt right after a publish, without a full app rebuild.
 */
function publishInvalidationAndWarmup(): void {
  // Expire the cached documents immediately and invalidate each static page
  // entry so the next render waits for fresh data instead of serving stale HTML.
  updateTag(WEBSITE_CONTENT_TAG);
  for (const path of PUBLIC_PAGE_PATHS) {
    revalidatePath(path);
  }

  after(async () => {
    const base = publicAppUrl();
    await Promise.all(
      PUBLIC_WARM_PATHS.map(async (path) => {
        try {
          await fetch(`${base}${path}`, {
            cache: "no-store",
            headers: {
              "cache-control": "no-cache",
            },
          });
        } catch (error) {
          console.warn(
            `[cms] Static warm-up failed for ${path}:`,
            error instanceof Error ? error.message : error,
          );
        }
      }),
    );
  });
}

export type SaveDocActionResult =
  | {
      ok: true;
      updatedAt: string;
      updatedByName: string;
      message: string;
    }
  | {
      ok: false;
      kind: "validation" | "conflict" | "forbidden" | "not_found" | "error";
      message: string;
      fieldErrors?: Record<string, string>;
    };

export async function saveWebsiteDocAction(input: {
  key: string;
  content: unknown;
  baseUpdatedAt: string | null;
}): Promise<SaveDocActionResult> {
  let user;
  try {
    user = await requireCmsUser();
  } catch {
    return {
      ok: false,
      kind: "forbidden",
      message: "Your session has expired. Sign in again to save changes.",
    };
  }

  if (!isWebsiteDocKey(input.key)) {
    return { ok: false, kind: "not_found", message: "Unknown content document." };
  }

  const result = await saveWebsiteDoc({
    key: input.key,
    content: input.content,
    baseUpdatedAt: input.baseUpdatedAt,
    user,
  });

  if (!result.ok) return result;

  publishInvalidationAndWarmup();
  refresh();

  return {
    ok: true,
    updatedAt: result.updatedAt,
    updatedByName: result.updatedByName,
    message: "Saved — changes are live on the website.",
  };
}

export async function restoreRevisionFormAction(
  formData: FormData,
): Promise<void> {
  let user;
  try {
    user = await requireCmsUser();
  } catch {
    redirect(cmsPath("login"));
  }

  const rawKey = formData.get("pageKey");
  const key: WebsiteDocKey | null =
    typeof rawKey === "string" && isWebsiteDocKey(rawKey) ? rawKey : null;

  if (!key) redirect(cmsPath());

  const parsed = z
    .object({ revisionId: z.string().uuid() })
    .safeParse({ revisionId: formData.get("revisionId") });

  if (!parsed.success) {
    redirect(cmsPath(`content/${key}/history?error=Invalid revision.`));
  }

  const result = await restoreWebsiteRevision({
    revisionId: parsed.data.revisionId,
    user,
  });

  if (!result.ok) {
    redirect(
      cmsPath(
        `content/${key}/history?error=${encodeURIComponent(result.message)}`,
      ),
    );
  }

  publishInvalidationAndWarmup();
  redirect(cmsPath(`content/${key}?restored=1`));
}
