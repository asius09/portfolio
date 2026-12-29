import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
  },
  experimental: {
    optimizePackageImports: [
      "@tabler/icons-react",
      "react-icons",
      "@lobehub/icons",
      "motion",
    ],
  },
};

export default nextConfig;
