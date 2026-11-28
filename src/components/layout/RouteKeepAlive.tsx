'use client';

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { usePathname } from 'next/navigation';
import CareerDashboardEntry from '@/components/career/CareerDashboardEntry';
import {
  LazyCodingChallengesPage,
  LazyDashboardHomePage,
  LazyDesignListPage,
  LazyFitnessTransformationEntry,
  LazySettingsPage,
  type LazyPageKey,
} from '@/lib/lazy/pages';
import {
  getKeepAliveMounted,
  markKeepAliveMounted,
  markPageRendered,
} from '@/lib/lazy/pageLoadRegistry';

const KEEP_ALIVE_PAGES = {
  '/dashboard': {
    pageKey: 'dashboard-home' as LazyPageKey,
    Page: LazyDashboardHomePage,
  },
  '/design': {
    pageKey: 'design-list' as LazyPageKey,
    Page: LazyDesignListPage,
  },
  '/code': {
    pageKey: 'coding-challenges' as LazyPageKey,
    Page: LazyCodingChallengesPage,
  },
  '/settings': {
    pageKey: 'settings' as LazyPageKey,
    Page: LazySettingsPage,
  },
  '/fitness/transformation': {
    pageKey: 'fitness-transformation' as LazyPageKey,
    Page: LazyFitnessTransformationEntry,
  },
  // Career is tiny — load eagerly (no lazy chunk) so first paint stays fast.
  '/career/dashboard': {
    pageKey: 'career-dashboard' as const,
    Page: CareerDashboardEntry,
  },
} as const;

type KeepAliveKey = keyof typeof KEEP_ALIVE_PAGES;

function getLazyKeepAliveKey(pathname: string): KeepAliveKey | null {
  if (pathname === '/dashboard') return '/dashboard';
  if (pathname === '/design') return '/design';
  if (pathname === '/code') return '/code';
  if (pathname === '/settings' || pathname.startsWith('/settings/')) {
    return '/settings';
  }
  if (pathname === '/fitness/transformation') return '/fitness/transformation';
  if (pathname === '/career/dashboard') return '/career/dashboard';
  return null;
}

/** Sub-routes kept via cached `children` (first visit only). */
function getChildrenKeepKey(pathname: string): string | null {
  if (getLazyKeepAliveKey(pathname)) return null;
  if (pathname.startsWith('/fitness/') || pathname.startsWith('/career/')) {
    return pathname;
  }
  return null;
}

function readInitialVisited(activeKey: KeepAliveKey | null): KeepAliveKey[] {
  const mounted = getKeepAliveMounted().filter(
    (key): key is KeepAliveKey => key in KEEP_ALIVE_PAGES,
  );
  if (activeKey && !mounted.includes(activeKey)) {
    return [...mounted, activeKey];
  }
  return mounted;
}

/**
 * Keeps visited module pages mounted for the whole browser session.
 * Loaders should only run on first mount — soft nav only toggles visibility.
 */
export default function RouteKeepAlive({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const lazyKey = getLazyKeepAliveKey(pathname);
  const childrenKey = getChildrenKeepKey(pathname);
  const childrenCacheRef = useRef(new Map<string, ReactNode>());

  const [visited, setVisited] = useState<KeepAliveKey[]>(() =>
    readInitialVisited(lazyKey),
  );

  if (childrenKey && !childrenCacheRef.current.has(childrenKey)) {
    childrenCacheRef.current.set(childrenKey, children);
  }

  useEffect(() => {
    if (!lazyKey) return;

    markKeepAliveMounted(lazyKey);
    markPageRendered(KEEP_ALIVE_PAGES[lazyKey].pageKey);

    setVisited((current) =>
      current.includes(lazyKey) ? current : [...current, lazyKey],
    );
  }, [lazyKey]);

  useEffect(() => {
    if (!childrenKey) return;
    markKeepAliveMounted(childrenKey);
    markPageRendered(childrenKey);
  }, [childrenKey]);

  const lazyKeys = useMemo(() => {
    if (!lazyKey) return visited;
    return visited.includes(lazyKey) ? visited : [...visited, lazyKey];
  }, [lazyKey, visited]);

  const childEntries = Array.from(childrenCacheRef.current.entries());

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      {lazyKeys.map((key) => {
        const { Page } = KEEP_ALIVE_PAGES[key];
        const active = key === lazyKey;

        return (
          <div
            key={key}
            className={active ? 'flex min-h-0 flex-1 flex-col' : 'hidden'}
            aria-hidden={!active}
            inert={!active ? true : undefined}
          >
            <Page />
          </div>
        );
      })}

      {childEntries.map(([key, node]) => {
        const active = key === childrenKey;
        return (
          <div
            key={key}
            className={active ? 'flex min-h-0 flex-1 flex-col' : 'hidden'}
            aria-hidden={!active}
            inert={!active ? true : undefined}
          >
            {node}
          </div>
        );
      })}

      {lazyKey ? (
        <div className="hidden" aria-hidden>
          {children}
        </div>
      ) : childrenKey ? null : (
        children
      )}
    </div>
  );
}
