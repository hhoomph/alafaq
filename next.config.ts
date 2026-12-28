import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  output: "standalone",
  experimental: {
    // Proxy buffers request bodies before route handlers run; uploads (media and
    // issue PDFs) can exceed the 10MB default, so allow larger payloads.
    proxyClientMaxBodySize: "80mb",
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "dqnxlhsgmg1ih.cloudfront.net",
      },
      // Admins can attach images from any external host.
      {
        protocol: "https",
        hostname: "**",
      },
      {
        protocol: "http",
        hostname: "**",
      },
    ],
  },
};

export default nextConfig;