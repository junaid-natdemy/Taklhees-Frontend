export interface ArticleQuickFact {
  label: string;
  value: string;
  icon?: 'briefcase' | 'map-pin' | 'clock' | 'coins' | 'file' | 'shield' | 'building';
}

export interface ArticleKeyTakeawayData {
  title?: string;
  body: string;
}

export interface ArticleSectionBlock {
  id?: string;
  heading: string;
  level: 2 | 3;
  paragraphs: string[];
}

export type ArticleContentBlock =
  | {
      type: 'heading';
      id?: string;
      level: 2 | 3 | 4;
      text: string;
    }
  | {
      type: 'paragraph';
      text: string;
      isHtml?: boolean;
    }
  | {
      type: 'image';
      src: string;
      alt: string;
      caption?: string;
      width?: number;
      height?: number;
    }
  | {
      type: 'table';
      caption?: string;
      headers: string[];
      rows: string[][];
    }
  | {
      type: 'steps';
      orientation?: 'horizontal' | 'vertical';
      items: { title: string; description?: string }[];
    }
  | {
      type: 'list';
      ordered?: boolean;
      items: { text: string; children?: string[] }[];
    }
  | {
      type: 'notice';
      variant: 'info' | 'tip' | 'warning' | 'takeaway';
      title?: string;
      body: string;
    }
  | {
      type: 'quote';
      text: string;
      attribution?: string;
    }
  | {
      type: 'inline-cta';
      heading: string;
      description?: string;
      ctaLabel: string;
      ctaHref: string;
    };

export interface BlogArticle {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string[];
  category: string;
  categoryIcon: 'shield' | 'file' | 'stethoscope' | 'briefcase' | 'building';
  publishedAt: string;
  updatedAt?: string;
  formattedDate: string;
  readingTimeMinutes: number;
  image: string;
  imageAlt: string;
  author: {
    name: string;
    role: string;
    image?: string;
    bio?: string;
    profileUrl?: string;
    type?: 'person' | 'organization';
  };
  overviewHeading?: string;
  introduction?: string[];
  keyTakeaway?: ArticleKeyTakeawayData;
  quickFacts?: ArticleQuickFact[];
  sections?: ArticleSectionBlock[];
  blocks?: ArticleContentBlock[];
  conclusionHeading?: string;
  conclusionContent?: string;
  keyTakeaways?: string[];
  conclusionImage?: string;
  conclusionImageAlt?: string;
  isFeatured?: boolean;
  showInListing?: boolean;
}

export interface ArticleTocItem {
  id: string;
  label: string;
  children?: readonly ArticleTocItem[];
}

export interface ArticleOverviewRow {
  label: string;
  value: string;
}

export interface ArticleInlineLink {
  label: string;
  href: string;
}

export interface BlogArticleSection01 {
  eyebrow: string;
  introParagraphs: readonly string[];
  internalLinks?: readonly ArticleInlineLink[];
  overviewHeading: string;
  overviewSubtitle: string;
  overviewRows: readonly ArticleOverviewRow[];
  overviewNote: string;
  tocHeading: string;
  tocItems: readonly ArticleTocItem[];
}

export interface PaginatedBlogResult {
  items: BlogArticle[];
  featured: BlogArticle | null;
  supporting: BlogArticle[];
  currentPage: number;
  totalPages: number;
  totalItems: number;
  hasPrevious: boolean;
  hasNext: boolean;
}
