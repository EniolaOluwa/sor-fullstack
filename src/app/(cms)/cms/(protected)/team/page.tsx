import type { Metadata } from "next";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import TeamManager, { type TeamUser } from "@/features/cms/TeamManager";
import { cmsBasePath } from "@/lib/cms/constants";
import { getCurrentCmsUser } from "@/server/cms/guards";
import { listCmsUsers } from "@/server/services/cms-users";

export const metadata: Metadata = {
  title: "Team",
};

export const instant = false;

export default async function CmsTeamPage() {
  await connection();
  const user = await getCurrentCmsUser();
  if (!user) redirect(cmsBasePath());
  if (user.role !== "owner") redirect(cmsBasePath());

  const users = await listCmsUsers();
  const initialUsers: TeamUser[] = users.map((row) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    isActive: row.isActive,
    lastLoginAt: row.lastLoginAt ? row.lastLoginAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
  }));

  return <TeamManager initialUsers={initialUsers} currentUserId={user.id} />;
}
