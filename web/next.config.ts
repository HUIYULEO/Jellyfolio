import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "jellyjournal.com",
        pathname: "/assets/images/**",
      },
    ],
  },
};

export default nextConfig;
