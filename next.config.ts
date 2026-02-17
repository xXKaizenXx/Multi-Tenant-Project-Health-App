import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Optional: enable for full PPR (static shell + streamed holes). Requires wrapping
  // all dynamic data (cookies, DB) in <Suspense> on every route.
  // cacheComponents: true,
};

export default nextConfig;
