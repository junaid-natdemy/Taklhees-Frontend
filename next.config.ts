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
  // Ensure redirects from legacy root URLs, www host, and old slugs to canonical /ae/* & /in/* routes
  async redirects() {
    const publicHostOnly = [
      {
        type: 'host' as const,
        value: 'admin\\..*',
      },
    ];

    const legacyServiceRedirects: Array<[string, string]> = [
      ['/services/norka-registration-and-insurance', '/ae/services/embassy-consulate-norka-travel/norka-roots-services'],
      ['/services/norka-insurance', '/ae/services/embassy-consulate-norka-travel/norka-roots-services'],
      ['/services/engineering-license-application', '/ae/services/professional-healthcare-licensing/engineering-licensing-uae'],
      ['/services/expert-engineering-license', '/ae/services/professional-healthcare-licensing/engineering-licensing-uae'],
      ['/services/tawjeeh-centre-in-abu-dhabi', '/ae/services/labour-tasheel/authorized-tawjeeh-services'],
      ['/services/golden-visa-service', '/ae/services/visa-immigration/uae-golden-visa'],
      ['/services/influencer-license', '/ae/services/professional-healthcare-licensing/media-advertising-licensing'],
      ['/services/health-insurance-in-uae', '/ae/services/insurance-services/health-family-insurance'],
      ['/services/visa-services', '/ae/services/visa-immigration'],
      ['/services/equivalency-certificate-services', '/ae/services/education-attestation/equivalency-verification-services'],
      ['/services/daman-company-endorsement-and-renewal', '/ae/services/insurance-services/daman-health-insurance'],
      ['/services/civil-marriage-and-sharia-marriage-services', '/ae/services/family-judicial-legal/marriage-services-uae'],
      ['/services/how-to-register-a-will-in-uae-step-by-step-service-guide', '/ae/services/family-judicial-legal/wills-inheritance-services'],
      ['/services/doh-professional-licensing', '/ae/services/professional-healthcare-licensing/healthcare-professional-licensing'],
      ['/services/icv-certification-service', '/ae/services/tax-accounting/tax-advisory-compliance'],
      ['/services/fine-reduction-and-tax-penalty-waiver', '/ae/services/fine-penalty-waivers/fine-waivers-reductions'],
      ['/services/corporate-tax-registration-and-filing', '/ae/services/tax-accounting/corporate-tax-services'],
    ];

    const legacyProposalRedirects: Array<[string, string]> = [
      ['/proposals/business-setup', '/ae/services/business-setup/company-formation-uae'],
      ['/proposals/civil-marriage-and-sharia-marriage-services', '/ae/services/family-judicial-legal/marriage-services-uae'],
      ['/proposals/daman-company-endorsement-and-renewal', '/ae/services/insurance-services/daman-health-insurance'],
      ['/proposals/doh-professional-licensing', '/ae/services/professional-healthcare-licensing/healthcare-professional-licensing'],
      ['/proposals/emirates-id-and-insurance-services', '/ae/services/visa-immigration/emirates-id-services'],
      ['/proposals/engineering-license-application', '/ae/services/professional-healthcare-licensing/engineering-licensing-uae'],
      ['/proposals/family-insurance', '/ae/services/insurance-services/health-family-insurance'],
      ['/proposals/family-visa', '/ae/services/visa-immigration/family-residence-visa'],
      ['/proposals/health-insurance-in-uae', '/ae/services/insurance-services/health-family-insurance'],
      ['/proposals/how-to-register-a-will-in-uae-step-by-step-service-guide', '/ae/services/family-judicial-legal/wills-inheritance-services'],
      ['/proposals/influencer-license', '/ae/services/professional-healthcare-licensing/media-advertising-licensing'],
      ['/proposals/norka-insurance', '/ae/services/embassy-consulate-norka-travel/norka-roots-services'],
      ['/proposals/norka-registration-and-insurance', '/ae/services/embassy-consulate-norka-travel/norka-roots-services'],
      ['/proposals/pro-service', '/ae/services/business-setup/corporate-pro-government-relations'],
      ['/proposals/tawjeeh-centre-in-abu-dhabi', '/ae/services/labour-tasheel/authorized-tawjeeh-services'],
      ['/proposals/vat-registration-and-filing', '/ae/services/tax-accounting/vat-excise-tax-services'],
      ['/proposals/vehicle-insurance', '/ae/services/insurance-services/vehicle-motor-insurance'],
    ];

    const legacyBlogRedirects: Array<[string, string]> = [
      // ADMCC CCTV guide variants -> canonical seeded article
      ['/blog/cctv-permit-abu-dhabi-the-complete-2026-admcc-guide', '/ae/blog/cctv-permit-abu-dhabi-admcc-2026-guide'],
      ['/blog/cctv-permit-Abu-Dhabi-the-complete-2026-admcc-guide', '/ae/blog/cctv-permit-abu-dhabi-admcc-2026-guide'],
      ['/blog/cctv-permit-abu-dhabi-the-complete-admcc-guide', '/ae/blog/cctv-permit-abu-dhabi-admcc-2026-guide'],
      ['/blog/cctv-permit-admcc-guide', '/ae/blog/cctv-permit-abu-dhabi-admcc-2026-guide'],
      // Renamed seeded articles
      ['/blog/doh-license-in-abu-dhabi-the-complete-2026-guide-for-healthcare-professionals-and-facilities', '/ae/blog/doh-license-abu-dhabi-healthcare-professionals-2026'],
      ['/blog/uae-trade-licence-2026-complete-step-by-step-guide-for-abu-dhabi-and-dubai', '/ae/blog/uae-trade-licence-2026-abu-dhabi-dubai-guide'],
      ['/blog/complete-guide-to-getting-a-trade-license-in-the-uae-llc-establishment-and-tajer-licenses', '/ae/blog/uae-trade-licence-2026-abu-dhabi-dubai-guide'],
      ['/blog/icv-in-country-value-certificate-in-abu-dhabi', '/ae/blog/icv-certification-abu-dhabi-government-tenders-2026'],
      ['/blog/comprehensive-tax-services-in-the-uae-expert-vat-and-corporate-tax-solutions', '/ae/blog/uae-corporate-tax-vat-filing-compliance-2026'],
      ['/blog/golden-visa-uae-your-path-to-long-term-residency', '/ae/blog/uae-family-golden-visa-sponsorship-requirements-2026'],
      ['/blog/family-visa-in-abu-dhabi-2026-complete-guide-2', '/ae/blog/uae-family-golden-visa-sponsorship-requirements-2026'],
      ['/blog/family-visa-in-abu-dhabi-2026-family-visa-in-abu-dubai-2026-complete-guide-2', '/ae/blog/uae-family-golden-visa-sponsorship-requirements-2026'],
      ['/blog/family-visa-requirements-and-documents-in-uae', '/ae/blog/uae-family-golden-visa-sponsorship-requirements-2026'],
      ['/blog/how-foreign-entrepreneurs-can-start-a-business-in-abu-dhabi-in-2026', '/ae/blog/foreign-entrepreneurs-start-business-abu-dhabi-2026'],
      ['/blog/affordable-and-efficient-pro-services-in-abu-dhabi-2026', '/ae/blog/tasheel-amer-tawjeeh-pro-document-clearing-2026'],
      ['/blog/professional-pro-services', '/ae/blog/tasheel-amer-tawjeeh-pro-document-clearing-2026'],
      // Typo/duplicate variants -> canonical high-traffic slugs (for admin re-publishing)
      ['/blog/uae-engineering-license-2026-step-by-step-guide-for-abu-dubai-and-dubai', '/ae/blog/uae-engineering-license-2026-step-by-step-guide-for-abu-dhabi-and-dubai'],
      ['/blog/uae-engineering-license-2026-step-by-step-guide-for-abudhabi-and-dubai', '/ae/blog/uae-engineering-license-2026-step-by-step-guide-for-abu-dhabi-and-dubai'],
      ['/blog/uae-engineering-license-2026-step-by-step-guide-for-dubai-and-dubai', '/ae/blog/uae-engineering-license-2026-step-by-step-guide-for-abu-dhabi-and-dubai'],
      ['/blog/uae-engineering-license-join-abu-dhabi-and-dubai', '/ae/blog/uae-engineering-license-2026-step-by-step-guide-for-abu-dhabi-and-dubai'],
      ['/blog/how-to-convert-your-foreign-driving-license-to-a-license-complete-2026-step-by-step-guide-for-expats', '/ae/blog/how-to-convert-your-foreign-driving-license-to-a-uae-license-complete-2026-step-by-step-guide-for-expats'],
      ['/blog/how-to-convert-your-foreign-license-to-a-uae-license-complete-2026-step-by-step-guide-for-expats', '/ae/blog/how-to-convert-your-foreign-driving-license-to-a-uae-license-complete-2026-step-by-step-guide-for-expats'],
    ];

    return [
      // Canonicalize www -> apex domain
      {
        source: '/:path*',
        has: [{ type: 'host' as const, value: 'www.takhleesbusiness.com' }],
        destination: 'https://takhleesbusiness.com/:path*',
        permanent: true,
      },
      {
        source: '/about',
        destination: '/ae/about',
        permanent: true,
        missing: publicHostOnly,
      },
      {
        source: '/contact',
        destination: '/ae/contact',
        permanent: true,
        missing: publicHostOnly,
      },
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
      ...legacyServiceRedirects.map(([source, destination]) => ({
        source,
        destination,
        permanent: true,
        missing: publicHostOnly,
      })),
      {
        source: '/services/:slug',
        destination: '/ae/services',
        permanent: true,
        missing: publicHostOnly,
      },
      ...legacyProposalRedirects.map(([source, destination]) => ({
        source,
        destination,
        permanent: true,
        missing: publicHostOnly,
      })),
      {
        source: '/proposals/:slug',
        destination: '/ae/proposals',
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
      ...legacyBlogRedirects.map(([source, destination]) => ({
        source,
        destination,
        permanent: true,
        missing: publicHostOnly,
      })),
      {
        source: '/blog/:slug',
        destination: '/ae/blog/:slug',
        permanent: true,
        missing: publicHostOnly,
      },
    ];
  },
};

export default nextConfig;
