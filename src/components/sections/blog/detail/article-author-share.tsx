'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Check, Link2, MessageCircle } from 'lucide-react';
import type { BlogArticle } from '@/features/blog/types';

export interface ArticleAuthorAndShareProps {
  article: BlogArticle;
  canonicalBaseUrl?: string;
}

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function ArticleAuthorAndShare({
  article,
  canonicalBaseUrl = 'https://takhleesbusiness.com',
}: ArticleAuthorAndShareProps) {
  const [copied, setCopied] = useState(false);
  const canonicalUrl = `${canonicalBaseUrl.replace(/\/$/, '')}/ae/blog/${article.slug}`;
  const [origin, setOrigin] = useState(() => canonicalBaseUrl.replace(/\/$/, ''));

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.origin) {
      setOrigin(window.location.origin);
    }
  }, []);

  const exactArticleUrl = `${origin}/ae/blog/${article.slug}`;
  const whatsAppHref = `https://wa.me/?text=${encodeURIComponent(`${article.title} — ${exactArticleUrl}`)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(exactArticleUrl || canonicalUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  const author = article.author;
  const hasAuthorName = Boolean(author?.name?.trim());
  const bioText = author?.bio?.trim() || author?.role?.trim();

  return (
    <section
      aria-label="Article author and sharing"
      className="flex flex-col justify-between gap-5 border-t border-[#C9A45C]/30 pt-5 dark:border-[#C9A45C]/20 lg:flex-row lg:items-center"
    >
      {/* Left: Author Information */}
      {hasAuthorName ? (
        <div className="flex items-start gap-3.5 sm:items-center">
          {author.image ? (
            <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border border-[#C9A45C]/45 bg-[#F4F0E6] dark:border-[#C9A45C]/30 dark:bg-[#0C120F]">
              <Image
                src={author.image}
                alt={author.name}
                fill
                loading="eager"
                decoding="async"
                sizes="44px"
                className="object-cover"
              />
            </div>
          ) : author.type === 'person' ? (
            <div
              aria-hidden="true"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#C9A45C]/45 bg-[#EAF2EC] font-serif text-sm font-bold text-[#063D30] dark:border-[#C9A45C]/30 dark:bg-[#0D1E16] dark:text-[#6EE7A8]"
            >
              {getInitials(author.name)}
            </div>
          ) : (
            <div
              aria-hidden="true"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#C9A45C]/45 bg-white dark:border-[#C9A45C]/30 dark:bg-[#0C120F]"
            >
              <Image
                src="/icons/takhlees-emblem.png"
                alt=""
                width={22}
                height={22}
                loading="eager"
                decoding="async"
              />
            </div>
          )}

          <div className="min-w-0 max-w-[440px]">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#063D30] dark:text-[#6EE7A8]">
              Article By
            </p>
            {author.profileUrl ? (
              <Link
                href={author.profileUrl}
                className="mt-0.5 inline-block font-serif text-[16px] font-bold text-[#171717] underline-offset-4 hover:underline dark:text-[#F5F5F2]"
              >
                {author.name}
              </Link>
            ) : (
              <p className="mt-0.5 font-serif text-[16px] font-bold text-[#171717] dark:text-[#F5F5F2]">
                {author.name}
              </p>
            )}
            {bioText && (
              <p className="mt-0.5 text-[12.5px] leading-snug text-[#525954] dark:text-white/70">
                {bioText}
              </p>
            )}
          </div>
        </div>
      ) : (
        <div />
      )}

      {/* Right: Share This Article */}
      <div className="shrink-0">
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#063D30] dark:text-[#6EE7A8]">
          Share This Article
        </p>
        <div className="mt-1.5 flex flex-wrap items-center gap-2">
          <a
            href={whatsAppHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Share this article on WhatsApp"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#C9A45C]/35 bg-[linear-gradient(148deg,rgba(255,254,250,0.9)_0%,rgba(249,245,233,0.78)_100%)] px-3 py-1.5 text-[12.5px] font-medium text-[#171717] ring-1 ring-inset ring-white/85 shadow-[0_4px_12px_-4px_rgba(12,38,24,0.1)] backdrop-blur-sm md:backdrop-blur-xl backdrop-saturate-150 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#063D30] hover:text-[#063D30] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#146736] dark:border-[#C9A45C]/25 dark:bg-[linear-gradient(148deg,rgba(16,32,24,0.84)_0%,rgba(10,20,15,0.78)_100%)] dark:text-[#F5F5F2] dark:ring-white/10 dark:hover:border-[#6EE7A8] dark:hover:text-[#6EE7A8]"
          >
            <MessageCircle className="h-3.5 w-3.5 text-[#146736] dark:text-[#6EE7A8]" aria-hidden="true" />
            <span>WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={handleCopy}
            aria-label="Copy article link"
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#C9A45C]/35 bg-[linear-gradient(148deg,rgba(255,254,250,0.9)_0%,rgba(249,245,233,0.78)_100%)] px-3 py-1.5 text-[12.5px] font-medium text-[#171717] ring-1 ring-inset ring-white/85 shadow-[0_4px_12px_-4px_rgba(12,38,24,0.1)] backdrop-blur-sm md:backdrop-blur-xl backdrop-saturate-150 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#063D30] hover:text-[#063D30] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#146736] dark:border-[#C9A45C]/25 dark:bg-[linear-gradient(148deg,rgba(16,32,24,0.84)_0%,rgba(10,20,15,0.78)_100%)] dark:text-[#F5F5F2] dark:ring-white/10 dark:hover:border-[#6EE7A8] dark:hover:text-[#6EE7A8]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#146736] dark:text-[#6EE7A8]" aria-hidden="true" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Link2 className="h-3.5 w-3.5 text-[#063D30] dark:text-[#6EE7A8]" aria-hidden="true" />
                <span>Copy Link</span>
              </>
            )}
          </button>
        </div>
        <span className="sr-only" aria-live="polite">
          {copied ? 'Article link copied to clipboard.' : ''}
        </span>
      </div>
    </section>
  );
}
