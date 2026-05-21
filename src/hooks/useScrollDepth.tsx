import { useEffect, useRef } from 'react';
import { track } from '@/lib/analytics';

/**
 * Tracks scroll depth on the current page and fires `homepage_scroll_depth`
 * once per milestone (25/50/75/100%) per page-load.
 */
export const useScrollDepth = (page: string, milestones: number[] = [25, 50, 75, 100]) => {
  const firedRef = useRef<Set<number>>(new Set());
  const maxDepthRef = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) return;
      const depth = Math.min(100, Math.round((scrollTop / docHeight) * 100));
      if (depth > maxDepthRef.current) maxDepthRef.current = depth;

      for (const m of milestones) {
        if (depth >= m && !firedRef.current.has(m)) {
          firedRef.current.add(m);
          track('homepage_scroll_depth', { page, milestone: m, depth_pct: depth });
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [page, milestones]);
};
