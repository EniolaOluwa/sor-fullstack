import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { desc, eq, inArray } from "drizzle-orm";
import {
  getDefaultDoc,
  WEBSITE_DOCS,
  WEBSITE_DOC_KEYS,
} from "@/lib/website/registry";
import { countPlaceholders } from "@/lib/website/placeholders";
import {
  isWebsiteDocKey,
  settingsSchema,
  websiteDocSchemas,
  type WebsiteDocContent,
  type WebsiteDocKey,
} from "@/lib/website/schema";
import { db } from "../db/client";
import {
  cmsUsers,
  websiteContent,
  websiteRevisions,
} from "../db/schema";
import type { CmsUserSession } from "../cms/guards";

export const WEBSITE_CONTENT_TAG = "website-content";
const MAX_REVISIONS = 20;

/* -------------------------------------------------------------------------- */
/* Public (cached) reads                                                       */
/* -------------------------------------------------------------------------- */

/**
 * Cached read used by public pages and metadata. Falls back to the code
 * defaults when a document is missing or fails schema validation, so a bad
 * save can never take a public page down.
 */
export async function getWebsiteDoc<K extends WebsiteDocKey>(
  key: K,
): Promise<WebsiteDocContent<K>> {
  "use cache";
  // Keep every public page static until a CMS publish invalidates the tag.
  cacheLife("max");
  cacheTag(WEBSITE_CONTENT_TAG);

  const [row] = await db
    .select({ content: websiteContent.content })
    .from(websiteContent)
    .where(eq(websiteContent.key, key))
    .limit(1);

  const parsed = websiteDocSchemas[key].safeParse(row?.content);
  if (parsed.success) return parsed.data as WebsiteDocContent<K>;

  if (row) {
    console.error(`[website-content] Invalid stored content for "${key}" — using defaults.`);
  }
  return getDefaultDoc(key);
}

export async function getSiteSettings() {
  return getWebsiteDoc("settings");
}

/** Latest publish timestamp across all website documents (sitemap lastModified). */
export async function getWebsiteLastModified(): Promise<Date> {
  "use cache";
  cacheLife("max");
  cacheTag(WEBSITE_CONTENT_TAG);

  const rows = await db
    .select({ updatedAt: websiteContent.updatedAt })
    .from(websiteContent);

  return rows.reduce(
    (latest, row) => (row.updatedAt > latest ? row.updatedAt : latest),
    new Date(0),
  );
}

/* -------------------------------------------------------------------------- */
/* CMS (fresh) reads                                                           */
/* -------------------------------------------------------------------------- */

export type WebsiteDocEditorData = {
  key: WebsiteDocKey;
  content: WebsiteDocContent;
  updatedAt: string | null;
  updatedByName: string | null;
  placeholderCount: number;
  exists: boolean;
};

function parseStoredDoc<K extends WebsiteDocKey>(
  key: K,
  raw: unknown,
): WebsiteDocContent {
  const parsed = websiteDocSchemas[key].safeParse(raw);
  if (parsed.success) return parsed.data as WebsiteDocContent;
  if (raw !== undefined) {
    console.error(`[website-content] Invalid stored content for "${key}" — using defaults.`);
  }
  return getDefaultDoc(key) as WebsiteDocContent;
}

export async function getWebsiteDocForEditor(
  key: WebsiteDocKey,
): Promise<WebsiteDocEditorData> {
  const [row] = await db
    .select({
      content: websiteContent.content,
      updatedAt: websiteContent.updatedAt,
      updatedByName: cmsUsers.name,
    })
    .from(websiteContent)
    .leftJoin(cmsUsers, eq(websiteContent.updatedBy, cmsUsers.id))
    .where(eq(websiteContent.key, key))
    .limit(1);

  const content = parseStoredDoc(key, row?.content);

  return {
    key,
    content,
    updatedAt: row?.updatedAt.toISOString() ?? null,
    updatedByName: row?.updatedByName ?? null,
    placeholderCount: countPlaceholders(content),
    exists: Boolean(row),
  };
}

export type WebsiteDocMetaSummary = {
  key: WebsiteDocKey;
  label: string;
  title: string;
  description: string;
};

/** Fresh metadata for every page document (used by the CMS SEO duplicate check). */
export async function listWebsiteDocMetaSummaries(): Promise<
  WebsiteDocMetaSummary[]
> {
  const rows = await db
    .select({ key: websiteContent.key, content: websiteContent.content })
    .from(websiteContent);

  const byKey = new Map(rows.map((row) => [row.key, row.content]));

  return WEBSITE_DOC_KEYS.flatMap((key) => {
    if (key === "settings") return [];
    const content = parseStoredDoc(key, byKey.get(key)) as {
      meta?: { title?: string; description?: string };
    };
    return [
      {
        key,
        label: WEBSITE_DOCS[key].label,
        title: content.meta?.title ?? "",
        description: content.meta?.description ?? "",
      },
    ];
  });
}

export type WebsiteDocSummary = {
  key: WebsiteDocKey;
  label: string;
  description: string;
  publicPath: string | null;
  updatedAt: string | null;
  updatedByName: string | null;
  placeholderCount: number;
  exists: boolean;
};

export async function listWebsiteDocSummaries(): Promise<
  WebsiteDocSummary[]
> {
  const rows = await db
    .select({
      key: websiteContent.key,
      content: websiteContent.content,
      updatedAt: websiteContent.updatedAt,
      updatedByName: cmsUsers.name,
    })
    .from(websiteContent)
    .leftJoin(cmsUsers, eq(websiteContent.updatedBy, cmsUsers.id));

  const byKey = new Map(rows.map((row) => [row.key, row]));

  return WEBSITE_DOC_KEYS.map((key) => {
    const definition = WEBSITE_DOCS[key];
    const row = byKey.get(key);
    const content = parseStoredDoc(key, row?.content);
    return {
      key,
      label: definition.label,
      description: definition.description,
      publicPath: definition.publicPath,
      updatedAt: row?.updatedAt.toISOString() ?? null,
      updatedByName: row?.updatedByName ?? null,
      placeholderCount: countPlaceholders(content),
      exists: Boolean(row),
    };
  });
}

export type WebsiteRevisionSummary = {
  id: string;
  createdAt: string;
  createdByName: string | null;
  content: WebsiteDocContent;
};

export async function listWebsiteRevisions(
  key: WebsiteDocKey,
): Promise<WebsiteRevisionSummary[]> {
  const rows = await db
    .select({
      id: websiteRevisions.id,
      createdAt: websiteRevisions.createdAt,
      createdByName: cmsUsers.name,
      content: websiteRevisions.content,
    })
    .from(websiteRevisions)
    .leftJoin(cmsUsers, eq(websiteRevisions.createdBy, cmsUsers.id))
    .where(eq(websiteRevisions.pageKey, key))
    .orderBy(desc(websiteRevisions.createdAt), desc(websiteRevisions.id))
    .limit(MAX_REVISIONS);

  return rows.map((row) => ({
    id: row.id,
    createdAt: row.createdAt.toISOString(),
    createdByName: row.createdByName,
    content: parseStoredDoc(key, row.content),
  }));
}

/* -------------------------------------------------------------------------- */
/* Mutations                                                                   */
/* -------------------------------------------------------------------------- */

export type SaveDocResult =
  | {
      ok: true;
      content: WebsiteDocContent;
      updatedAt: string;
      updatedByName: string;
    }
  | {
      ok: false;
      kind: "validation" | "conflict" | "forbidden" | "not_found" | "error";
      message: string;
      fieldErrors?: Record<string, string>;
    };

function zodFieldErrors(error: {
  issues: { path: PropertyKey[]; message: string }[];
}): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const path = issue.path.map(String).join(".");
    if (!errors[path]) errors[path] = issue.message;
  }
  return errors;
}

/**
 * Validates and publishes a website document live. Every save is optimistic-
 * concurrency checked and records a revision in the same transaction. Only an
 * owner may change the `contentReady` indexing flag.
 */
export async function saveWebsiteDoc(input: {
  key: WebsiteDocKey;
  content: unknown;
  baseUpdatedAt: string | null;
  user: CmsUserSession;
}): Promise<SaveDocResult> {
  const { key, user } = input;
  const parsed = websiteDocSchemas[key].safeParse(input.content);

  if (!parsed.success) {
    return {
      ok: false,
      kind: "validation",
      message: "Please fix the highlighted fields before saving.",
      fieldErrors: zodFieldErrors(parsed.error),
    };
  }

  const nextContent = parsed.data as WebsiteDocContent;
  const now = new Date();

  const result = await db.transaction(async (tx): Promise<SaveDocResult> => {
    const [existing] = await tx
      .select()
      .from(websiteContent)
      .where(eq(websiteContent.key, key))
      .for("update");

    const currentUpdatedAt = existing?.updatedAt.toISOString() ?? null;
    if (input.baseUpdatedAt !== currentUpdatedAt) {
      return {
        ok: false,
        kind: "conflict",
        message:
          "Someone else changed this content while you were editing. Reload the editor to get the latest version, then reapply your edits.",
      };
    }

    if (existing) {
      const existingParsed = websiteDocSchemas[key].safeParse(existing.content);
      const previous = existingParsed.success ? existingParsed.data : null;
      const next = websiteDocSchemas[key].safeParse(nextContent);

      if (key === "settings" && previous && next.success) {
        const prevReady = settingsSchema.safeParse(previous).data?.contentReady;
        const nextReady = settingsSchema.safeParse(next.data).data?.contentReady;
        if (prevReady !== nextReady && user.role !== "owner") {
          return {
            ok: false,
            kind: "forbidden",
            message: "Only an owner can change search indexing readiness.",
          };
        }
      }
    } else if (key === "settings" && user.role !== "owner") {
      return {
        ok: false,
        kind: "forbidden",
        message: "Only an owner can create the site settings document.",
      };
    }

    if (existing) {
      await tx
        .update(websiteContent)
        .set({ content: nextContent, updatedAt: now, updatedBy: user.id })
        .where(eq(websiteContent.key, key));
    } else {
      await tx.insert(websiteContent).values({
        key,
        content: nextContent,
        updatedAt: now,
        updatedBy: user.id,
        createdAt: now,
      });
    }

    await tx.insert(websiteRevisions).values({
      pageKey: key,
      content: nextContent,
      createdBy: user.id,
      createdAt: now,
    });

    const extras = await tx
      .select({ id: websiteRevisions.id })
      .from(websiteRevisions)
      .where(eq(websiteRevisions.pageKey, key))
      .orderBy(desc(websiteRevisions.createdAt), desc(websiteRevisions.id))
      .offset(MAX_REVISIONS);

    if (extras.length > 0) {
      await tx.delete(websiteRevisions).where(
        inArray(
          websiteRevisions.id,
          extras.map((row) => row.id),
        ),
      );
    }

    return {
      ok: true,
      content: nextContent,
      updatedAt: now.toISOString(),
      updatedByName: user.name,
    };
  });

  return result;
}

/** Restores a saved snapshot by publishing it as a new live revision. */
export async function restoreWebsiteRevision(input: {
  revisionId: string;
  user: CmsUserSession;
}): Promise<SaveDocResult> {
  const [revision] = await db
    .select()
    .from(websiteRevisions)
    .where(eq(websiteRevisions.id, input.revisionId))
    .limit(1);

  if (!revision) {
    return {
      ok: false,
      kind: "not_found",
      message: "That revision no longer exists.",
    };
  }

  if (!isWebsiteDocKey(revision.pageKey)) {
    return {
      ok: false,
      kind: "error",
      message: "That revision belongs to an unknown document.",
    };
  }

  const [current] = await db
    .select({ updatedAt: websiteContent.updatedAt })
    .from(websiteContent)
    .where(eq(websiteContent.key, revision.pageKey))
    .limit(1);

  return saveWebsiteDoc({
    key: revision.pageKey,
    content: revision.content,
    baseUpdatedAt: current?.updatedAt.toISOString() ?? null,
    user: input.user,
  });
}
