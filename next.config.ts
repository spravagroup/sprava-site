import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{ protocol: 'https', hostname: 'ligapic.s3.eu-central-1.amazonaws.com' }],
  },
  poweredByHeader: false,
};

export default nextConfig;
