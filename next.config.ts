import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Images come from Sanity's CDN, which resizes them itself (see the loader).
    loader: "custom",
    loaderFile: "./src/lib/content/image-loader.ts",
  },
};

export default nextConfig;
