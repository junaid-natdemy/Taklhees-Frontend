import type { Metadata } from 'next';

export const SITE_URL = 'https://takhleesbusiness.com';
export const DEFAULT_OG_IMAGE = '/images/takhlees-hero-visual-dark.png';

export function stripTitleBrand(raw: string): string {
  return raw.replace(/\s*\|\s*Takhlees Business$/i, '').trim();
}

export function combineCmsHeadline(
  prefix: string,
  highlight?: string
): string {
  const cleanPrefix = prefix.trim();
  const cleanHighlight = (highlight ?? '').trim();
  if (!cleanHighlight) return cleanPrefix;
  return `${cleanPrefix} ${cleanHighlight}`.trim();
}

export function truncateSeoDescription(raw: string, maxLen = 160): string {
  const normalized = raw.replace(/\s+/g, ' ').trim();
  if (normalized.length <= maxLen) return normalized;
  const sliced = normalized.slice(0, maxLen - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  const boundary = lastSpace > maxLen * 0.6 ? lastSpace : sliced.length;
  return `${sliced.slice(0, boundary).trimEnd()}…`;
}

export interface BuildCmsMetadataOptions {
  route: string;
  title: string;
  description: string;
  keywords?: string[];
  image?: string;
  imageAlt?: string;
  ogType?: 'website' | 'article';
  noTemplate?: boolean;
  locale?: string;
  hreflangCode?: string;
}

export function buildCmsMetadata({
  route,
  title,
  description,
  keywords,
  image = DEFAULT_OG_IMAGE,
  imageAlt = 'Takhlees Business — UAE Business Setup & Corporate PRO Services',
  ogType = 'website',
  noTemplate = false,
  locale = 'en_AE',
  hreflangCode = 'en-AE',
}: BuildCmsMetadataOptions): Metadata {
  const canonicalPath = route.startsWith('/') ? route : `/${route}`;
  const canonicalUrl = `${SITE_URL}${canonicalPath}`;
  const cleanTitle = stripTitleBrand(title);
  const fullSocialTitle = cleanTitle
    ? `${cleanTitle} | Takhlees Business`
    : 'Takhlees Business';
  const seoDescription = truncateSeoDescription(description);

  return {
    title: noTemplate ? { absolute: fullSocialTitle } : cleanTitle,
    description: seoDescription,
    ...(keywords && keywords.length > 0 ? { keywords } : {}),
    alternates: {
      canonical: canonicalUrl,
      languages: {
        [hreflangCode]: canonicalUrl,
        'x-default': canonicalUrl,
      },
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    openGraph: {
      title: fullSocialTitle,
      description: seoDescription,
      url: canonicalUrl,
      siteName: 'Takhlees Business',
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: imageAlt,
        },
      ],
      locale,
      type: ogType,
    },
    twitter: {
      card: 'summary_large_image',
      title: fullSocialTitle,
      description: seoDescription,
      images: [image],
    },
  };
}
