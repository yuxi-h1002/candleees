import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  images: {
    // Images are pre-encoded to AVIF at build time (scripts/optimize-assets.mjs) and served as
    // static files by this loader, so nothing is encoded on request.
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    qualities: [60, 75],
    deviceSizes: [640, 828, 1080, 1440, 1920],
    imageSizes: [48, 96, 160, 256, 384],
  },
  async headers() {
    const cache = [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" }];
    return [
      { source: "/images/:path*", headers: cache },
      { source: "/_img/:path*", headers: cache },
    ];
  },
};

export default nextConfig;
