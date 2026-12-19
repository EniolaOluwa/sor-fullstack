import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import CmsSessionKeepAlive from "@/features/cms/CmsSessionKeepAlive";
import CmsShell from "@/features/cms/CmsShell";
import { cmsBasePath, cmsPath } from "@/lib/cms/constants";
import { getCurrentCmsUser } from "@/server/cms/guards";

/**
 * Auth-gated CMS shell. Reads the CMS session on every request, so the segment
 * is explicitly request-time (`instant = false`). The proxy already redirects
 * cookie-less visitors; this layout performs the real session + active-user
 * check.
 */
export const instant = false;

export default async function CmsProtectedLayout({
  children,
}: {
  children: ReactNode;
}) {
  await connection();

  const user = await getCurrentCmsUser();
  if (!user) redirect(cmsPath("login"));

  const basePath = cmsBasePath();
  if (!basePath) redirect("/");

  return (
    <>
      <CmsSessionKeepAlive basePath={basePath} />
      <CmsShell
        basePath={basePath}
        user={{ name: user.name, email: user.email, role: user.role }}
      >
        {children}
      </CmsShell>
    </>
  );
}
