import type { NextConfig } from "next";

// cacheComponents and partialPrefetching are intentionally off: every page is
// per-user and must re-check the session against the database on each request
// (FR-USR-02), so plain dynamic rendering is the simpler, safer model.
const nextConfig: NextConfig = {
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
