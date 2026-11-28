'use client';

import { useEffect } from 'react';
import {
  hasPageRendered,
  markPageRendered,
} from '@/lib/lazy/pageLoadRegistry';

/**
 * Best-practice blocking loader:
 * - Show only on the first unresolved load for `key` in this browser session
 * - After content has rendered once, never show the full loader again
 *   (hard refresh clears the session registry)
 *
 * Use with keep-alive pages so the component itself also stays mounted.
 */
export function useOnceLoader(
  key: string,
  isLoading: boolean,
  hasContent: boolean,
) {
  useEffect(() => {
    if (hasContent) {
      markPageRendered(key);
    }
  }, [key, hasContent]);

  const alreadyRendered = hasPageRendered(key);
  return isLoading && !hasContent && !alreadyRendered;
}
