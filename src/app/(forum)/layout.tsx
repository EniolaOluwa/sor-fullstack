import type { ReactNode } from "react";
import { connection } from "next/server";
import PublicSiteShell from "@/features/church-site/PublicSiteShell";
import ForumHoldingShell from "@/features/forum/ForumHoldingShell";
import { isPublicWebsiteLive } from "@/lib/website/launch-mode";

/**
 * The forum keeps its own layout so it can stay public while the marketing
 * website is held under construction. Once live, it uses the normal public
 * site header/footer.
 */
export default async function ForumRootLayout({
  children,
}: {
  children: ReactNode;
}) {
  await connection();

  if (isPublicWebsiteLive()) {
    return <PublicSiteShell>{children}</PublicSiteShell>;
  }

  return <ForumHoldingShell>{children}</ForumHoldingShell>;
}
