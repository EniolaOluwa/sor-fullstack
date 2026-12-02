import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  output: "standalone",
  // geoip-lite reads its bundled MaxMind database from disk at runtime — keep
  // it external so the data files are traced into the standalone build.
  serverExternalPackages: ["geoip-lite"],
  outputFileTracingIncludes: {
    "/api/testimony/visit": ["./node_modules/geoip-lite/data/**/*"],
  },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "res.cloudinary.com" }],
  },
  experimental: {
    serverActions: {
      // Post images are uploaded through a Server Action (default limit is 1MB).
      bodySizeLimit: "12mb",
    },
  },
};

export default nextConfig;
