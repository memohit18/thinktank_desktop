'use client';

import ComponentLoadingFallback from '@/components/ui/ComponentLoadingFallback';
import { useOnceLoader } from '@/hooks/useOnceLoader';

type OnceLoaderProps = {
  /** Stable session key, e.g. "design-list" or "fitness-meals". */
  cacheKey: string;
  isLoading: boolean;
  /** True once we have something meaningful to show (cached API data, etc.). */
  hasContent: boolean;
  label?: string;
  className?: string;
  children: React.ReactNode;
};

/**
 * Renders a blocking loader only on the first load for `cacheKey`.
 * After the first successful content render, children stay visible even if
 * queries refetch — no remount loader flash until hard refresh.
 */
export default function OnceLoader({
  cacheKey,
  isLoading,
  hasContent,
  label,
  className,
  children,
}: OnceLoaderProps) {
  const showLoader = useOnceLoader(cacheKey, isLoading, hasContent);

  if (showLoader) {
    return (
      <ComponentLoadingFallback label={label} className={className} />
    );
  }

  return <>{children}</>;
}
