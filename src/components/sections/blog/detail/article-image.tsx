import Image from 'next/image';

export interface ArticleImageProps {
  src: string;
  alt: string;
  caption?: string;
  width?: number;
  height?: number;
}

export function ArticleImage({
  src,
  alt,
  caption,
  width = 1200,
  height = 675,
}: ArticleImageProps) {
  if (!src.trim()) return null;

  return (
    <figure className="mx-auto my-2 w-full max-w-[700px] overflow-hidden">
      <div className="relative aspect-[16/8.5] w-full overflow-hidden rounded-2xl border border-[#C9A45C]/35 bg-[#EFECE4] p-1.5 ring-1 ring-inset ring-white/80 shadow-[0_14px_32px_-14px_rgba(12,38,24,0.14)] backdrop-blur-md dark:border-[#C9A45C]/25 dark:bg-[#0D1310] dark:ring-white/10">
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          loading="eager"
          decoding="async"
          sizes="(max-width: 768px) 100vw, 740px"
          className="h-full w-full rounded-[12px] object-cover"
        />
      </div>
      {caption && (
        <figcaption className="mt-2.5 text-center text-[13px] leading-relaxed text-[#525954] dark:text-white/65">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
