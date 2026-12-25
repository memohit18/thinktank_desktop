import type { LucideIcon } from 'lucide-react';
import {
  Briefcase,
  Box,
  Code2,
  Dumbbell,
  LayoutDashboard,
  ListTodo,
} from 'lucide-react';

/**
 * Single source of truth for portal modules / sidebar nav.
 * Add new modules here — sidebar and module visibility both read from this list.
 */
export const PORTAL_MODULE_GROUPS = [
  { id: 'workspace', label: 'Workspace' },
  { id: 'personal', label: 'Personal' },
] as const;

export type PortalModuleGroupId = (typeof PORTAL_MODULE_GROUPS)[number]['id'];

export const PORTAL_MODULES = [
  {
    id: 'dashboard',
    name: 'Dashboard',
    shortName: 'Home',
    href: '/dashboard',
    description: 'Overview and quick links for your workspace.',
    group: 'workspace',
    icon: LayoutDashboard,
    pathPrefixes: ['/dashboard'],
  },
  {
    id: 'todo',
    name: 'Todo',
    shortName: 'Todo',
    href: '/todo',
    description: 'Your own list of things to do.',
    group: 'personal',
    icon: ListTodo,
    pathPrefixes: ['/todo'],
  },
  {
    id: 'design',
    name: 'Design',
    shortName: 'Design',
    href: '/design',
    description: 'HLD and LLD whiteboard designs.',
    group: 'workspace',
    icon: Box,
    pathPrefixes: ['/design'],
  },
  {
    id: 'coding-challenges',
    name: 'Coding Challenges',
    shortName: 'Code',
    href: '/code',
    description: 'DSA practice track with editor and submissions.',
    group: 'workspace',
    icon: Code2,
    pathPrefixes: ['/code'],
  },
  {
    id: 'fitforge',
    name: 'Fitness',
    shortName: 'Fitness',
    href: '/fitness/transformation',
    description: 'Fitness onboarding, workouts, nutrition, and coaching.',
    group: 'personal',
    icon: Dumbbell,
    pathPrefixes: ['/fitforge', '/fitness'],
  },
  {
    id: 'career',
    name: 'Career',
    shortName: 'Career',
    href: '/career/dashboard',
    description: 'Career profile, preferences, resumes, and auto-apply.',
    group: 'personal',
    icon: Briefcase,
    pathPrefixes: ['/career'],
  },
] as const;

export type PortalModuleId = (typeof PORTAL_MODULES)[number]['id'];

export type PortalModule = (typeof PORTAL_MODULES)[number] & {
  icon: LucideIcon;
};

export function getPortalModule(
  moduleId: PortalModuleId,
): PortalModule | undefined {
  return PORTAL_MODULES.find((module) => module.id === moduleId) as
    | PortalModule
    | undefined;
}

export function isPortalModuleId(value: string): value is PortalModuleId {
  return PORTAL_MODULES.some((module) => module.id === value);
}

export function isModuleNavActive(
  module: Pick<PortalModule, 'pathPrefixes'>,
  pathname: string,
) {
  return module.pathPrefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export function groupPortalModules<T extends { group: PortalModuleGroupId }>(
  modules: readonly T[],
) {
  return PORTAL_MODULE_GROUPS.map((group) => ({
    ...group,
    items: modules.filter((module) => module.group === group.id),
  })).filter((group) => group.items.length > 0);
}

/** Where a bottom bar tab opens, when that is not the module's own link. */
const BOTTOM_NAV_HREFS: Partial<Record<PortalModuleId, string>> = {
  fitforge: '/fitness/dashboard',
};

export function getBottomNavHref(module: Pick<PortalModule, 'id' | 'href'>) {
  return BOTTOM_NAV_HREFS[module.id] ?? module.href;
}

/** Tab order in the phone bottom bar. */
const BOTTOM_NAV_ORDER: readonly PortalModuleId[] = [
  'dashboard',
  'todo',
  'fitforge',
  'career',
  'coding-challenges',
  'design',
];

export function sortForBottomNav<T extends { id: PortalModuleId }>(
  modules: readonly T[],
) {
  return [...modules].sort(
    (a, b) => BOTTOM_NAV_ORDER.indexOf(a.id) - BOTTOM_NAV_ORDER.indexOf(b.id),
  );
}

/**
 * How the phone shell frames a route:
 * - tabs: top bar and bottom bar
 * - workspace: neither, because the page fills the screen and has its own back link
 */
export type MobileChrome = 'tabs' | 'workspace';

export function getMobileChrome(pathname: string): MobileChrome {
  if (/^\/code\/[^/]+$/.test(pathname)) return 'workspace';
  if (pathname.startsWith('/design/board/')) return 'workspace';
  return 'tabs';
}
