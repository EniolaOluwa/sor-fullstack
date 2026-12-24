import type { ReactNode } from "react";
import { Suspense } from "react";
import VisitTracker from "@/features/analytics/VisitTracker";
import PublicSiteShell from "@/features/church-site/PublicSiteShell";

/**
 * Public shell for the DLCF Lugbe Testimony page. It shares the public website
 * chrome and design system (design.md §4.4 and §4.5), while keeping its own
 * tables, actions and product-scoped visit analytics. The Testimony admin
 * remains a separate standalone monochrome workspace.
 */
export default function TestimonyLayout({ children }: { children: ReactNode }) {
  return (
    <PublicSiteShell>
      {children}
      <Suspense fallback={null}>
        <VisitTracker endpoint="/api/testimony/visit" />
      </Suspense>
    </PublicSiteShell>
  );
}
