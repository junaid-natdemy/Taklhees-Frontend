import Image from 'next/image';
import { cn } from '@/lib/utils';

interface FramedBranchImageProps {
  src: string;
  alt: string;
  sizes: string;
  position?: string;
  scale?: number;
  priority?: boolean;
  className?: string;
}

/**
 * Renders a branch image with per-frame focal position and zoom (0.5x–1.8x).
 * When zoomed out below 1.0x, renders a soft blurred ambient fill behind an
 * uncropped `object-contain` view so portraits/tall photos never get sliced.
 */
export function FramedBranchImage({
  src,
  alt,
  sizes,
  position = '50% 35%',
  scale = 1,
  priority = false,
  className,
}: FramedBranchImageProps) {
  const isZoomedOut = scale < 1;

  return (
    <>
      {isZoomedOut && (
        <Image
          src={src}
          alt=""
          aria-hidden="true"
          fill
          loading="eager"
          decoding="async"
          sizes={sizes}
          className="scale-110 object-cover opacity-50 blur-xl saturate-125"
        />
      )}
      <Image
        src={src}
        alt={alt}
        fill
        priority={priority}
        loading="eager"
        decoding="async"
        fetchPriority={priority ? 'high' : undefined}
        sizes={sizes}
        style={{
          objectPosition: isZoomedOut ? '50% 50%' : position,
          transform: scale !== 1 ? `scale(${scale})` : undefined,
          transformOrigin: isZoomedOut ? '50% 50%' : position,
        }}
        className={cn(
          isZoomedOut ? 'object-contain' : 'object-cover',
          className
        )}
      />
    </>
  );
}
