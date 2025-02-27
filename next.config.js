/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ["firebasestorage.googleapis.com"] // Add Firebase Storage hostname here
  },
  // ...existing configuration...
}

module.exports = nextConfig;
