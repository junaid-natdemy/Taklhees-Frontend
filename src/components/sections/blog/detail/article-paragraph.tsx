import type { ReactNode } from 'react';
import Link from 'next/link';
import { sanitizeRichTextHtml } from '@/features/blog/content-parser';

export interface ArticleParagraphProps {
  text: string;
  isHtml?: boolean;
}

function renderInlineMarkdown(text: string): ReactNode[] {
  const tokenRegex = /(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  const parts: ReactNode[] = [];
  let lastIndex = 0;
  let match = tokenRegex.exec(text);

  while (match) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    if (token.startsWith('[')) {
      const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (linkMatch) {
        const [, label, href] = linkMatch;
        const isInternal = href.startsWith('/');
        const isSafeExternal = /^https?:\/\//i.test(href);
        if (isInternal) {
          parts.push(
            <Link
              key={match.index}
              href={href}
              className="font-medium text-[#146736] underline decoration-[#C9A45C]/65 underline-offset-4 transition-colors hover:text-[#063D30] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#146736] dark:text-[#6EE7A8] dark:hover:text-white"
            >
              {label}
            </Link>
          );
        } else if (isSafeExternal) {
          parts.push(
            <a
              key={match.index}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#146736] underline decoration-[#C9A45C]/65 underline-offset-4 transition-colors hover:text-[#063D30] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#146736] dark:text-[#6EE7A8] dark:hover:text-white"
            >
              {label}
            </a>
          );
        } else {
          parts.push(label);
        }
      }
    } else if (token.startsWith('**')) {
      parts.push(
        <strong key={match.index} className="font-semibold text-[#171717] dark:text-white">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('*')) {
      parts.push(<em key={match.index}>{token.slice(1, -1)}</em>);
    }

    lastIndex = tokenRegex.lastIndex;
    match = tokenRegex.exec(text);
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts;
}

export function ArticleParagraph({ text, isHtml }: ArticleParagraphProps) {
  if (!text.trim()) return null;

  if (isHtml) {
    const safeHtml = sanitizeRichTextHtml(text);
    return (
      <p
        className="text-[15.5px] leading-[1.76] text-[#2A302C] dark:text-white/85 sm:text-[16.5px] [&_a]:font-medium [&_a]:text-[#146736] [&_a]:underline [&_a]:decoration-[#C9A45C]/65 [&_a]:underline-offset-4 hover:[&_a]:text-[#063D30] dark:[&_a]:text-[#6EE7A8] [&_strong]:font-semibold [&_strong]:text-[#171717] dark:[&_strong]:text-white"
        dangerouslySetInnerHTML={{ __html: safeHtml }}
      />
    );
  }

  return (
    <p className="text-[15.5px] leading-[1.76] text-[#2A302C] dark:text-white/85 sm:text-[16.5px]">
      {renderInlineMarkdown(text)}
    </p>
  );
}
