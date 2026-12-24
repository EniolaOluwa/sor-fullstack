import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import ForumTopicsManager from "@/features/cms/ForumTopicsManager";
import { cmsBasePath, cmsPath } from "@/lib/cms/constants";
import { getCurrentCmsUser } from "@/server/cms/guards";
import { listAdminForumTopics } from "@/server/services/forum-moderation";

export const metadata: Metadata = {
  title: "Forum topics",
};

export const instant = false;

export default async function CmsForumTopicsPage() {
  await connection();
  const user = await getCurrentCmsUser();
  if (!user) redirect(cmsPath("login"));
  const basePath = cmsBasePath();
  if (!basePath) redirect("/");

  const topics = await listAdminForumTopics();
  return <ForumTopicsManager basePath={basePath} topics={topics} />;
}
