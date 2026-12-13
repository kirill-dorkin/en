import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: { unoptimized: true },
  devIndicators: false,
  headers: async () => [
    {
      // react-admin reads the list size from this header
      source: "/api/(.*)",
      headers: [{ key: "Content-Range", value: "bytes : 0-9/*" }],
    },
  ],
};

export default nextConfig;
