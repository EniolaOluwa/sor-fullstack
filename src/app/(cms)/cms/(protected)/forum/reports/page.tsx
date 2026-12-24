import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import ForumReportsManager from "@/features/cms/ForumReportsManager";
import { cmsBasePath, cmsPath } from "@/lib/cms/constants";
import { getCurrentCmsUser } from "@/server/cms/guards";
import { listAdminForumReports } from "@/server/services/forum-moderation";

export const metadata: Metadata = {
  title: "Forum reports",
};

export const instant = false;

export default async function CmsForumReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string | string[] }>;
}) {
  await connection();
  const user = await getCurrentCmsUser();
  if (!user) redirect(cmsPath("login"));
  const basePath = cmsBasePath();
  if (!basePath) redirect("/");

  const query = await searchParams;
  const raw = Array.isArray(query.status) ? query.status[0] : query.status;
  const status = raw === "resolved" ? "resolved" : "open";
  const reports = await listAdminForumReports(status);

  return (
    <ForumReportsManager basePath={basePath} reports={reports} status={status} />
  );
}
