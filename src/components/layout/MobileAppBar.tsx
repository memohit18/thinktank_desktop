'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { APP_BAR_ACTIONS_ID } from '@/components/layout/AppBarActions';
import UserAvatar from '@/components/layout/UserAvatar';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { getFitnessPhoneTitle } from '@/lib/fitness/navConfig';
import { prefetchLazyPage } from '@/lib/lazy/pages';
import { isModuleNavActive } from '@/lib/navigation/portalModules';
import { useSettings } from '@/providers/SettingsProvider';

/**
 * Mobile/tablet only — desktop shell is unchanged. In Fitness it names the page
 * and has no settings link, because FitnessBottomNav has one.
 */
export default function MobileAppBar({ inFitness }: { inFitness: boolean }) {
  const pathname = usePathname();
  const { visibleModules } = useSettings();
  const user = useCurrentUser();
  const isSettings =
    pathname === '/settings' || pathname.startsWith('/settings/');
  const title = isSettings
    ? 'Settings'
    : inFitness
      ? getFitnessPhoneTitle(pathname)
      : (visibleModules.find((module) => isModuleNavActive(module, pathname))
          ?.shortName ?? 'Veyron');

  return (
    <header
      data-app-bar
      className="sticky top-0 z-30 flex shrink-0 items-center justify-between gap-3 bg-background px-5 pb-2 pt-[calc(0.5rem+env(safe-area-inset-top))] sm:px-4 lg:hidden"
    >
      <p className="min-w-0 truncate text-[28px] font-bold leading-[34px] tracking-[-0.6px] text-foreground">
        {title}
      </p>
      <div className="flex shrink-0 items-center gap-2">
        <div id={APP_BAR_ACTIONS_ID} className="flex gap-2" />
        {inFitness ? null : (
          <Link
            href="/settings"
            aria-label="Open settings"
            aria-current={isSettings ? 'page' : undefined}
            onTouchStart={() => prefetchLazyPage('settings')}
            onFocus={() => prefetchLazyPage('settings')}
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full"
          >
            {user.isLoading ? (
              <span className="size-11 rounded-full bg-muted" />
            ) : (
              <UserAvatar
                name={user.name}
                email={user.email}
                avatar={user.avatar}
                size={44}
              />
            )}
          </Link>
        )}
      </div>
    </header>
  );
}
