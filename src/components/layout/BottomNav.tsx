'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { prefetchPortalModule } from '@/lib/lazy/pages';
import {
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
      className="pointer-events-none fixed inset-x-0 bottom-0 z-30 pb-[calc(0.5rem+env(safe-area-inset-bottom))] pl-[calc(0.75rem+env(safe-area-inset-left))] pr-[calc(0.75rem+env(safe-area-inset-right))] lg:hidden"
    >
      <ul className="pointer-events-auto mx-auto flex h-16 max-w-md items-center gap-1 rounded-[1.75rem] border border-sidebar-border bg-sidebar-bg p-1.5 shadow-[0_10px_30px_rgba(0,0,0,0.22)]">
        {sortForBottomNav(visibleModules).map((module) => {
          const Icon = module.icon;
          const isActive = isModuleNavActive(module, pathname);

          return (
            <li key={module.id} className="h-full min-w-0 flex-1">
              <Link
                href={module.href}
                aria-current={isActive ? 'page' : undefined}
                onTouchStart={() => prefetchPortalModule(module.id)}
                onFocus={() => prefetchPortalModule(module.id)}
                className={`flex h-full flex-col items-center justify-center gap-1 rounded-[1.35rem] text-[11px] leading-none outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent ${
                  isActive
                    ? 'bg-sidebar-active-bg font-semibold text-sidebar-active-fg'
                    : 'font-medium text-sidebar-text'
                }`}
              >
                <Icon className="size-5 shrink-0" aria-hidden />
                <span className="max-w-full truncate">{module.shortName}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
