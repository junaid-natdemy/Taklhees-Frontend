import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  experimental: {
    optimizePackageImports: [
      'lucide-react',
      'motion',
      'date-fns',
      '@radix-ui/react-avatar',
    ],
  },
  images: {
    unoptimized: process.env.NODE_ENV === 'development',
    formats: ['image/webp'],
    qualities: [75, 85, 95],
    minimumCacheTTL: 2592000,
    deviceSizes: [390, 640, 768, 1024, 1280, 1536, 1920, 2560, 3840],
    imageSizes: [32, 48, 64, 96, 128, 256, 384],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'takhleesbusiness.com',
      },
      {
        protocol: 'https',
        hostname: '*.s3.*.amazonaws.com',
      },
      {
        protocol: 'https',
        hostname: '*.s3.amazonaws.com',
      },
      {
        protocol: 'https',
        hostname: '*.cloudfront.net',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '8000',
      },
      {
        protocol: 'http',
        hostname: '127.0.0.1',
        port: '8000',
      },
    ],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(self)',
          },
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on',
          },
        ],
      },
      {
        source: '/images/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=2592000, stale-while-revalidate=86400',
          },
        ],
      },
      {
        source: '/icons/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=2592000, stale-while-revalidate=86400',
          },
        ],
      },
      {
        source: '/sw.js',
        headers: [
          {
            key: 'Cache-Control',
            value: 'no-cache, no-store, must-revalidate',
          },
        ],
      },
    ];
  },
  async rewrites() {
    const djangoOrigin = (
      process.env.DJANGO_API_ORIGIN || 'http://127.0.0.1:8000'
    ).replace(/\/+$/, '');
    return [
      {
        source: '/api/v1/:path*',
        destination: `${djangoOrigin}/api/v1/:path*`,
      },
      {
        source: '/media/:path*',
        destination: `${djangoOrigin}/media/:path*`,
      },
    ];
  },
  // Ensure redirects from legacy root URLs to country versions (public host only)
  async redirects() {
    const publicHostOnly = [
      {
        type: 'host' as const,
        value: 'admin\\..*',
      },
    ];
    return [
      {
        source: '/courses',
        destination: '/in/courses',
        permanent: true,
        missing: publicHostOnly,
      },
      {
        source: '/teachers',
        destination: '/in/teachers',
        permanent: true,
        missing: publicHostOnly,
      },
      {
        source: '/admissions',
        destination: '/in/admissions',
        permanent: true,
        missing: publicHostOnly,
      },
      {
        source: '/services',
        destination: '/ae/services',
        permanent: true,
        missing: publicHostOnly,
      },
      {
        source: '/branches',
        destination: '/ae/branches',
        permanent: true,
        missing: publicHostOnly,
      },
      {
        source: '/gallery',
        destination: '/ae/gallery',
        permanent: true,
        missing: publicHostOnly,
      },
      {
        source: '/career',
        destination: '/ae/career',
        permanent: true,
        missing: publicHostOnly,
      },
      {
        source: '/careers',
        destination: '/ae/career',
        permanent: true,
        missing: publicHostOnly,
      },
      {
        source: '/blog',
        destination: '/ae/blog',
        permanent: true,
        missing: publicHostOnly,
      },
    ];
  },
};

export default nextConfig;
