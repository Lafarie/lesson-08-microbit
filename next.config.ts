import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: "export",
  basePath: "/lesson-08-microbit",
  assetPrefix: "/lesson-08-microbit/",
  images: { unoptimized: true },
};

export default nextConfig;
