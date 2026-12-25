'use client';

import Link from 'next/link';
import { House } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { prefetchPortalModule } from '@/lib/lazy/pages';
import {
  getBottomNavHref,
  isModuleNavActive,
  sortForBottomNav,
} from '@/lib/navigation/portalModules';
import { useSettings } from '@/providers/SettingsProvider';

/**
 * Phone and tablet navigation. `data-bottom-nav` switches on --bottom-nav-h in
 * globals.css, which keeps page content, the coach button and toasts above it.
 */
export default function BottomNav() {
  const pathname = usePathname();
  const { visibleModules } = useSettings();

  return (
    <nav
      data-bottom-nav
      aria-label="Primary navigation"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-30 pb-[max(0.75rem,env(safe-area-inset-bottom))] pl-[calc(1rem+env(safe-area-inset-left))] pr-[calc(1rem+env(safe-area-inset-right))] lg:hidden"
    >
      <ul className="pointer-events-auto mx-auto flex h-[4.25rem] max-w-md items-center rounded-[1.875rem] bg-sidebar-bg p-[7px] shadow-[0_12px_28px_rgba(26,28,34,0.28)] dark:ring-1 dark:ring-sidebar-border">
        {sortForBottomNav(visibleModules).map((module) => {
          const Icon = module.id === 'dashboard' ? House : module.icon;
          const isActive = isModuleNavActive(module, pathname);

          return (
            <li key={module.id} className="h-full min-w-0 flex-1">
              <Link
                href={getBottomNavHref(module)}
                aria-current={isActive ? 'page' : undefined}
                onTouchStart={() => prefetchPortalModule(module.id)}
                onFocus={() => prefetchPortalModule(module.id)}
                className={`flex h-full flex-col items-center justify-center gap-[3px] rounded-[1.4375rem] text-[11px] font-semibold leading-[14px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent ${
                  isActive
                    ? 'bg-sidebar-active-bg text-sidebar-active-fg'
                    : 'text-sidebar-text'
                }`}
              >
                <Icon className="size-[21px] shrink-0" aria-hidden />
                <span className="max-w-full truncate">{module.shortName}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
