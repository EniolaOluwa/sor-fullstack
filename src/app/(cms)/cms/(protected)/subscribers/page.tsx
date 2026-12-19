import type { Metadata } from "next";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import SubscribersManager from "@/features/cms/SubscribersManager";
import { cmsBasePath, cmsPath } from "@/lib/cms/constants";
import { getCurrentCmsUser } from "@/server/cms/guards";
import { listNewsletterSubscribers } from "@/server/services/newsletter";

export const metadata: Metadata = {
  title: "Newsletter subscribers",
};

export const instant = false;

export default async function CmsSubscribersPage() {
  await connection();
  const user = await getCurrentCmsUser();
  if (!user) redirect(cmsPath("login"));
  if (user.role !== "owner") redirect(cmsBasePath());

  const subscribers = await listNewsletterSubscribers();
  return <SubscribersManager initialSubscribers={subscribers} />;
}
