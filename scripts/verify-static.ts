import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PUBLIC_WARM_PATHS } from "../src/lib/website/public-paths";

/**
 * Build guard: every public website route must stay in the static prerender
 * manifest. If someone introduces cookies(), headers(), searchParams or
 * uncached data into a public page, this check fails the build.
 */

type PrerenderRoute = {
  compute?: string;
  response?: string;
  renderingMode?: string;
};

const manifestPath = join(process.cwd(), ".next", "prerender-manifest.json");

if (!existsSync(manifestPath)) {
  console.error(
    "✖ Static check failed: .next/prerender-manifest.json not found. Run next build first.",
  );
  process.exit(1);
}

const manifest = JSON.parse(readFileSync(manifestPath, "utf8")) as {
  routes?: Record<string, PrerenderRoute>;
};

const failures: string[] = [];

for (const path of PUBLIC_WARM_PATHS) {
  const route = manifest.routes?.[path];
  if (!route) {
    failures.push(`${path} is missing from the prerender manifest`);
    continue;
  }
  if (route.compute !== "static") {
    failures.push(`${path} is not static (compute: ${route.compute ?? "unknown"})`);
  }
  if (route.response !== "complete") {
    failures.push(
      `${path} is not fully prerendered (response: ${route.response ?? "unknown"})`,
    );
  }
}

if (failures.length > 0) {
  console.error("✖ Public routes must be statically prerendered:");
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}

console.log(
  `✔ Static check passed for all ${PUBLIC_WARM_PATHS.length} public routes: ${PUBLIC_WARM_PATHS.join(", ")}`,
);
