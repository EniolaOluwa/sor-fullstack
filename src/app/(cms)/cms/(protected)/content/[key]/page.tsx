import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import DocumentEditor from "@/features/cms/editor/DocumentEditor";
import { cmsBasePath } from "@/lib/cms/constants";
import {
  getDocJsonSchema,
  WEBSITE_DOCS,
} from "@/lib/website/registry";
import { isWebsiteDocKey } from "@/lib/website/schema";
import { requireCmsUser } from "@/server/cms/guards";
import { getWebsiteDocForEditor } from "@/server/services/website-content";
import { listWebsiteMedia } from "@/server/services/website-media";

type PageProps = {
  params: Promise<{ key: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const instant = false;

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { key } = await params;
  if (!isWebsiteDocKey(key)) return { title: "Not found" };
  return { title: WEBSITE_DOCS[key].label };
}

export default async function CmsContentEditorPage({
  params,
  searchParams,
}: PageProps) {
  await connection();

  const { key } = await params;
  if (!isWebsiteDocKey(key)) notFound();

  const [editorData, media, user, query] = await Promise.all([
    getWebsiteDocForEditor(key),
    listWebsiteMedia(),
    requireCmsUser(),
    searchParams,
  ]);

  const definition = WEBSITE_DOCS[key];
  const basePath = cmsBasePath();
  const restored = query.restored === "1";
  // Normalize the Zod-generated schema into plain JSON-serializable objects
  // before crossing the server → client boundary.
  const jsonSchema = JSON.parse(
    JSON.stringify(getDocJsonSchema(key)),
  ) as ReturnType<typeof getDocJsonSchema>;

  return (
    <DocumentEditor
      key={key}
      docKey={key}
      docLabel={definition.label}
      docDescription={definition.description}
      publicPath={definition.publicPath}
      basePath={basePath}
      jsonSchema={jsonSchema}
      initialContent={editorData.content}
      initialUpdatedAt={editorData.updatedAt}
      initialUpdatedByName={editorData.updatedByName}
      initialMedia={media}
      canManageLaunch={user.role === "owner"}
      initialNotice={
        restored
          ? "Previous revision restored and published live."
          : undefined
      }
    />
  );
}
