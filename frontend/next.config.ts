import type { NextConfig } from "next";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  // 当通过 GitHub Actions 注入 NEXT_PUBLIC_BASE_PATH 时，自动设置 basePath/assets 前缀
  basePath: basePath || undefined,
  trailingSlash: true,
};

export default nextConfig;


