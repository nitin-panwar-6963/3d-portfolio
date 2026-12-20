/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // smaller production Docker image (Dockerfile sets STANDALONE=true; Vercel builds normally)
  output: process.env.STANDALONE === "true" ? "standalone" : undefined,
  eslint: {
    ignoreDuringBuilds: true
  }
};

export default nextConfig;
