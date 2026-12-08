import * as React from 'react';
import { cn } from '@/lib/utils';

export const UAE_FLAG_LETTER_CLASS =
  'inline-block bg-clip-text text-transparent bg-[linear-gradient(155deg,#C2242B_0%,#C2242B_30%,#00843D_38%,#00843D_64%,#171717_72%,#171717_100%)] dark:bg-[linear-gradient(155deg,#E4002B_0%,#E4002B_30%,#2EB04B_38%,#2EB04B_64%,#F5F5F2_72%,#F5F5F2_100%)]';

export type CurvedUnderlineColor = 'emerald' | 'gold' | 'uae';

interface CurvedUnderlineProps {
  color?: CurvedUnderlineColor;
  className?: string;
}

export function CurvedUnderline({
  color = 'emerald',
  className,
}: CurvedUnderlineProps) {
  const gradId = React.useId().replace(/:/g, '');

  const stops =
    color === 'gold'
      ? [
          { offset: '0%', color: '#D6B572', opacity: '0.35' },
          { offset: '35%', color: '#C9A45C', opacity: '0.98' },
          { offset: '78%', color: '#B99249', opacity: '0.95' },
          { offset: '100%', color: '#D6B572', opacity: '0.2' },
        ]
      : color === 'uae'
        ? [
            { offset: '0%', color: '#C2242B', opacity: '0.92' },
            { offset: '48%', color: '#146736', opacity: '0.98' },
            { offset: '100%', color: '#C9A45C', opacity: '0.88' },
          ]
        : [
            { offset: '0%', color: '#2EB04B', opacity: '0.4' },
            { offset: '38%', color: '#146736', opacity: '0.98' },
            { offset: '78%', color: '#20B765', opacity: '0.92' },
            { offset: '100%', color: '#146736', opacity: '0.25' },
          ];

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 220 18"
      fill="none"
      preserveAspectRatio="none"
      className={cn(
        'pointer-events-none absolute -bottom-1 left-[-2%] h-[9px] w-[104%] sm:h-[11px]',
        className
      )}
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="50%" x2="100%" y2="50%">
          {stops.map((s) => (
            <stop
              key={s.offset}
              offset={s.offset}
              stopColor={s.color}
              stopOpacity={s.opacity}
            />
          ))}
        </linearGradient>
      </defs>
      <path
        d="M3 12.5C58 5.2 138 3.2 216 9.6C160 8.5 76 11.2 4 15.2Z"
        fill={`url(#${gradId})`}
      />
    </svg>
  );
}

interface UaeFlagTextProps {
  word?: string;
  withUnderline?: boolean;
  underlineColor?: CurvedUnderlineColor;
  className?: string;
}

export function UaeFlagText({
  word = 'UAE',
  withUnderline = true,
  underlineColor = 'uae',
  className,
}: UaeFlagTextProps) {
  const letters = Array.from(word);
  return (
    <span
      className={cn(
        'relative inline-block font-bold',
        withUnderline && 'pb-1',
        className
      )}
    >
      {letters.map((ch, idx) => {
        const colorClass =
          idx === 0
            ? 'text-[#A31C1B] dark:text-[#E4002B]'
            : idx === 1
              ? 'text-current'
              : 'text-[#00843D] dark:text-[#16A05A]';
        return (
          <span key={idx} className={colorClass}>
            {ch}
          </span>
        );
      })}
      {withUnderline ? <CurvedUnderline color={underlineColor} /> : null}
    </span>
  );
}

export function renderHeadingWithUaeFlag(
  text: string,
  withUnderline = true
): React.ReactNode {
  if (!/\bUAE\b/i.test(text)) {
    return text;
  }
  const parts = text.split(/(\bUAE\b)/i);
  return parts.map((part, idx) =>
    /^UAE$/i.test(part) ? (
      <UaeFlagText key={idx} word={part} withUnderline={withUnderline} />
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}

interface AccentHeadingWordProps {
  children: React.ReactNode;
  color?: 'emerald' | 'gold';
  className?: string;
}

export function AccentHeadingWord({
  children,
  color = 'emerald',
  className,
}: AccentHeadingWordProps) {
  return (
    <span
      className={cn(
        'relative inline-block pb-1 font-semibold',
        color === 'gold'
          ? 'text-[#C99726] dark:text-[#E5C158]'
          : 'text-[#146736] dark:text-[#2EB04B]',
        className
      )}
    >
      <span>{children}</span>
      <CurvedUnderline color={color} />
    </span>
  );
}

/**
 * Renders a heading with UAE flag styling on every "UAE" token and a
 * matching curved underline on the final word (if it isn't already "UAE").
 */
export function renderHeadingWithLastAccent(
  text: string,
  color: 'emerald' | 'gold' = 'emerald'
): React.ReactNode {
  const trimmed = text.trim();
  if (!trimmed) return text;
  const parts = trimmed.split(/\s+/);
  const last = parts.pop() ?? '';
  const lead = parts.join(' ');
  const isLastUae = /^UAE\.?$/i.test(last);

  return (
    <>
      {lead ? <>{renderHeadingWithUaeFlag(lead)} </> : null}
      {isLastUae ? (
        <UaeFlagText word={last} />
      ) : (
        <AccentHeadingWord color={color}>{last}</AccentHeadingWord>
      )}
    </>
  );
}
