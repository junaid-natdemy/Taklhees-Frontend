'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';
import { motion, useReducedMotion } from 'motion/react';

const PEACEFUL_EASE: [number, number, number, number] = [0.25, 0.1, 0.25, 1];

interface PageTransitionProps {
  children: React.ReactNode;
  variant?: 'public' | 'admin';
  className?: string;
}

export function PageTransition({
  children,
  variant = 'public',
  className,
}: PageTransitionProps) {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();
  const visitedPathsRef = React.useRef<Set<string>>(new Set());

  // First visit to any route (initial load or first navigation) renders crisp with zero blur
  // so data-loading skeletons stay sharp; cached revisits dissolve in smoothly with blur.
  const isCachedRevisit = visitedPathsRef.current.has(pathname);

  React.useEffect(() => {
    visitedPathsRef.current.add(pathname);
  }, [pathname]);

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      key={pathname}
      className={className}
      initial={
        isCachedRevisit
          ? { opacity: 0.65, filter: 'blur(6px)' }
          : false
      }
      animate={{
        opacity: 1,
        filter: 'blur(0px)',
        transitionEnd: {
          filter: 'none',
        },
      }}
      transition={{
        duration: isCachedRevisit ? (variant === 'public' ? 0.36 : 0.32) : 0,
        ease: PEACEFUL_EASE,
      }}
    >
      {children}
    </motion.div>
  );
}
