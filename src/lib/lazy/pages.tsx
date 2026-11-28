'use client';

import type { ComponentType } from 'react';
import { lazyLoad, prefetchLazy } from '@/lib/lazy/lazyLoad';
import type { PortalModuleId } from '@/lib/navigation/portalModules';

type DefaultModule<P = Record<string, never>> = {
  default: ComponentType<P>;
};

export const PAGE_LOADERS = {
  'dashboard-home': () =>
    import('@/components/dashboard/DashboardHomePage') as Promise<
      DefaultModule
    >,
  'design-list': () =>
    import('@/components/design/DesignListPage') as Promise<DefaultModule>,
  'design-board': () =>
    import('@/components/design/whiteboard/DesignBoardPage') as Promise<
      DefaultModule<{ designId: string }>
    >,
  'coding-challenges': () =>
    import('@/components/code/CodingChallengesPage') as Promise<DefaultModule>,
  'code-solve': () =>
    import('@/components/code/CodeSolveLoader') as Promise<
      DefaultModule<{ questionId: number }>
    >,
  settings: () =>
    import('@/components/settings/SettingsPage') as Promise<DefaultModule>,
  'fitness-transformation': () =>
    import('@/components/fitness/FitnessTransformationEntry') as Promise<
      DefaultModule
    >,
} as const;

export type LazyPageKey = keyof typeof PAGE_LOADERS;

const MODULE_PREFETCH_KEYS: Partial<Record<PortalModuleId, LazyPageKey[]>> = {
  dashboard: ['dashboard-home'],
  design: ['design-list'],
  'coding-challenges': ['coding-challenges'],
  fitforge: ['fitness-transformation'],
  // Career is eager-loaded in RouteKeepAlive (no lazy chunk).
  career: [],
};

export const LazyDashboardHomePage = lazyLoad(
  'dashboard-home',
  PAGE_LOADERS['dashboard-home'],
  { label: 'Loading dashboard…' },
);

export const LazyDesignListPage = lazyLoad(
  'design-list',
  PAGE_LOADERS['design-list'],
  { label: 'Loading designs…' },
);

export const LazyDesignBoardPage = lazyLoad<{ designId: string }>(
  'design-board',
  PAGE_LOADERS['design-board'],
  { label: 'Loading whiteboard…' },
);

export const LazyCodingChallengesPage = lazyLoad(
  'coding-challenges',
  PAGE_LOADERS['coding-challenges'],
  { label: 'Loading challenges…' },
);

export const LazyCodeSolveLoader = lazyLoad<{ questionId: number }>(
  'code-solve',
  PAGE_LOADERS['code-solve'],
  { label: 'Loading workspace…' },
);

export const LazySettingsPage = lazyLoad(
  'settings',
  PAGE_LOADERS.settings,
  { label: 'Loading settings…' },
);

export const LazyFitnessTransformationEntry = lazyLoad(
  'fitness-transformation',
  PAGE_LOADERS['fitness-transformation'],
  { label: 'Loading fitness…' },
);

export function prefetchLazyPage(key: LazyPageKey) {
  prefetchLazy(key, PAGE_LOADERS[key] as () => Promise<DefaultModule<unknown>>);
}

export function prefetchPortalModule(moduleId: PortalModuleId) {
  const keys = MODULE_PREFETCH_KEYS[moduleId] ?? [];
  for (const key of keys) {
    prefetchLazyPage(key);
  }
}
