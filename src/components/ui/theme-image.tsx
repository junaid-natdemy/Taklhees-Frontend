'use client';

import Image, { type ImageProps } from 'next/image';

export interface ThemeImageProps extends Omit<ImageProps, 'src' | 'className'> {
  lightSrc: string;
  darkSrc: string;
  lightClassName?: string;
  darkClassName?: string;
  className?: string;
}

/**
 * Renders both Light and Dark theme image variants with deterministic CSS
 * visibility ([data-theme-image] in globals.css), keeping off-thread async
 * decoding while pre-warming opposite-theme assets cleanly after mount.
 */
export function ThemeImage({
  lightSrc,
  darkSrc,
  lightClassName,
  darkClassName,
  className,
  alt = '',
  ...props
}: ThemeImageProps) {
  return (
    <>
      <Image
        {...props}
        src={lightSrc}
        alt={alt}
        loading="eager"
        decoding="async"
        data-theme-image="light"
        className={[className, lightClassName].filter(Boolean).join(' ')}
      />
      <Image
        {...props}
        src={darkSrc}
        alt=""
        aria-hidden="true"
        loading="eager"
        decoding="async"
        data-theme-image="dark"
        className={[className, darkClassName].filter(Boolean).join(' ')}
      />
    </>
  );
}
