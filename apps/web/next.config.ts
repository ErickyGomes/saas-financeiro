import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@saas-financeiro/design-tokens"],
  // Evita erro em dev: "Could not find ... segment-explorer-node.js#SegmentViewNode
  // in the React Client Manifest" (bug do bundler RSC com DevTools / segment explorer).
  experimental: {
    devtoolSegmentExplorer: false
  }
};

export default nextConfig;
