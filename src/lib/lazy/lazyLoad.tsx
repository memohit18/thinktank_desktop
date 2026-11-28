'use client';

import {
  createElement,
  useEffect,
  useState,
  type ComponentType,
} from 'react';
import ComponentLoadingFallback from '@/components/ui/ComponentLoadingFallback';
import {
  cachedLoader,
  getCachedComponent,
  prefetchLoader,
  setCachedComponent,
} from '@/lib/lazy/componentCache';
import {
  hasPageRendered,
  markPageRendered,
} from '@/lib/lazy/pageLoadRegistry';

type LazyLoadOptions = {
  label?: string;
};

type DefaultModule<P> = { default: ComponentType<P> };

/**
 * Lazy-load with session render tracking.
 * After the first successful render, never show a loading screen again
 * until a hard browser refresh.
 */
export function lazyLoad<P extends object = Record<string, never>>(
  key: string,
  loader: () => Promise<DefaultModule<P>>,
  options: LazyLoadOptions = {},
) {
  function LazyCached(props: P) {
    const [Comp, setComp] = useState<ComponentType<P> | null>(() =>
      getCachedComponent<P>(key),
    );
    const [error, setError] = useState<Error | null>(null);

    useEffect(() => {
      if (Comp) {
        markPageRendered(key);
        return;
      }

      const already = getCachedComponent<P>(key);
      if (already) {
        setComp(() => already);
        markPageRendered(key);
        return;
      }

      let cancelled = false;

      void cachedLoader(key, loader)
        .then((mod) => {
          setCachedComponent(key, mod.default);
          markPageRendered(key);
          if (!cancelled) setComp(() => mod.default);
        })
        .catch((err: unknown) => {
          if (!cancelled) {
            setError(err instanceof Error ? err : new Error(String(err)));
          }
        });

      return () => {
        cancelled = true;
      };
    }, [Comp]);

    if (error) {
      throw error;
    }

    if (!Comp) {
      // Already rendered once this session — avoid loading flash on remount.
      if (hasPageRendered(key)) {
        return null;
      }
      return <ComponentLoadingFallback label={options.label} />;
    }

    return createElement(Comp, props);
  }

  LazyCached.displayName = `Lazy(${key})`;
  return LazyCached;
}

export function prefetchLazy(
  key: string,
  loader: () => Promise<DefaultModule<unknown>>,
) {
  prefetchLoader(key, loader);
}
