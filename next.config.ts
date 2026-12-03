import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  output: process.env.FLEEK_BUILD_STANDALONE === "1" ? "standalone" : undefined,
};

export default nextConfig;
