"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { cmsPath } from "@/lib/cms/constants";
import { isWebsiteDocKey, type WebsiteDocKey } from "@/lib/website/schema";
import { requireCmsUser } from "@/server/cms/guards";
import {
  restoreWebsiteRevision,
  saveWebsiteDoc,
} from "@/server/services/website-content";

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

  redirect(cmsPath(`content/${key}?restored=1`));
}
