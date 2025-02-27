import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    domains: ["firebasestorage.googleapis.com"] // Add Firebase Storage hostname here
  },
};

export default nextConfig;
