import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import ForumThreadsManager from "@/features/cms/ForumThreadsManager";
import { cmsBasePath, cmsPath } from "@/lib/cms/constants";
import { getCurrentCmsUser } from "@/server/cms/guards";
import { listAdminForumThreads } from "@/server/services/forum-moderation";

export const metadata: Metadata = {
  title: "Forum threads",
};

export const instant = false;

type CmsForumPageProps = {
  searchParams: Promise<{
    status?: string | string[];
    q?: string | string[];
    page?: string | string[];
  }>;
};

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

export default async function CmsForumPage({ searchParams }: CmsForumPageProps) {
  await connection();
  const user = await getCurrentCmsUser();
  if (!user) redirect(cmsPath("login"));
  const basePath = cmsBasePath();
  if (!basePath) redirect("/");

  const query = await searchParams;
  const rawStatus = first(query.status);
  const status =
    rawStatus === "hidden" ||
    rawStatus === "locked" ||
    rawStatus === "reported"
      ? rawStatus
      : "all";
  const q = first(query.q).trim().slice(0, 120);
  const page = Number.parseInt(first(query.page) || "1", 10) || 1;

  const result = await listAdminForumThreads({ status, q, page });

  return (
    <ForumThreadsManager
      basePath={basePath}
      threads={result.threads}
      filters={{ status, q }}
      page={result.page}
      pageCount={result.pageCount}
      total={result.total}
    />
  );
}
