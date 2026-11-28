import type { ComponentType } from 'react';

type AnyModule = { default: unknown };

const promiseCache = new Map<string, Promise<AnyModule>>();
const moduleCache = new Map<string, AnyModule>();
const componentCache = new Map<string, ComponentType<never>>();

/**
 * Dedupes and caches dynamic import() promises + resolved modules
 * so revisits / prefetches reuse the same chunk.
 */
export function cachedLoader<T extends AnyModule>(
  key: string,
  loader: () => Promise<T>,
): Promise<T> {
  const existingModule = moduleCache.get(key);
  if (existingModule) {
    return Promise.resolve(existingModule as T);
  }

  const existingPromise = promiseCache.get(key);
  if (existingPromise) {
    return existingPromise as Promise<T>;
  }

  const promise = loader()
    .then((mod) => {
      moduleCache.set(key, mod);
      if (typeof mod.default === 'function') {
        componentCache.set(
          key,
          mod.default as ComponentType<never>,
        );
      }
      return mod;
    })
    .catch((error) => {
      promiseCache.delete(key);
      throw error;
    });

  promiseCache.set(key, promise);
  return promise;
}

export function getCachedComponent<P extends object = Record<string, never>>(
  key: string,
): ComponentType<P> | null {
  return (componentCache.get(key) as ComponentType<P> | undefined) ?? null;
}

export function setCachedComponent<P extends object>(
  key: string,
  component: ComponentType<P>,
) {
  componentCache.set(key, component as ComponentType<never>);
}

export function prefetchLoader(key: string, loader: () => Promise<AnyModule>) {
  void cachedLoader(key, loader);
}

export function hasCachedLoader(key: string) {
  return (
    componentCache.has(key) || moduleCache.has(key) || promiseCache.has(key)
  );
}

export function clearComponentCache(key?: string) {
  if (!key) {
    promiseCache.clear();
    moduleCache.clear();
    componentCache.clear();
    return;
  }
  promiseCache.delete(key);
  moduleCache.delete(key);
  componentCache.delete(key);
}
