import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  reactStrictMode: true,
  typedRoutes: true,
  // Silence workspace root inference warning by pinning the root here
  outputFileTracingRoot: process.cwd(),
}

export default nextConfig
