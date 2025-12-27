import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "api-assets.clashroyale.com",
      },
      {
        protocol: "https",
        hostname: "raw.githubusercontent.com",
      },
      {
        protocol: "https",
        hostname: "royaleapi.github.io"
      },
      {
        protocol: "https",
        hostname: "cdns3.royaleapi.com",
      }
    ],
  },
};

export default nextConfig;
