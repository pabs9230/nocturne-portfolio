import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // Keep tracing and module resolution scoped to this app in a multi-lockfile workspace.
  outputFileTracingRoot: __dirname,
  turbopack: {
    root: __dirname,
  },
};

export default nextConfig;
