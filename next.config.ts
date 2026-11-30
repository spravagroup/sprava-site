import { withPayload } from '@payloadcms/next/withPayload';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'ligapic.s3.eu-central-1.amazonaws.com' },
      { protocol: 'https', hostname: '*.public.blob.vercel-storage.com' },
    ],
    localPatterns: [{ pathname: '/api/media/file/**' }, { pathname: '/img/**' }, { pathname: '/_next/static/media/**' }],
  },
  poweredByHeader: false,
};

export default withPayload(nextConfig, { devBundleServerPackages: false });
