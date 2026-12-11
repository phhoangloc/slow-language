import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Keep generated AI-agent files out of the repository (see create-frontend skill, US-08).
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
