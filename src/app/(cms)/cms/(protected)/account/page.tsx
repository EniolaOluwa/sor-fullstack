import type { Metadata } from "next";
import { connection } from "next/server";
import AccountSettings from "@/features/cms/AccountSettings";
import { requireCmsPageUser } from "@/server/cms/guards";

export const metadata: Metadata = {
  title: "Account",
};

export const instant = false;

export default async function CmsAccountPage() {
  await connection();
  const user = await requireCmsPageUser();
  return (
    <AccountSettings
      user={{ name: user.name, email: user.email, role: user.role }}
    />
  );
}
