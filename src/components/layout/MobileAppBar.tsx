'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { X } from 'lucide-react';
import UserAvatar from '@/components/layout/UserAvatar';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { prefetchLazyPage } from '@/lib/lazy/pages';
import { isModuleNavActive } from '@/lib/navigation/portalModules';
import { useSettings } from '@/providers/SettingsProvider';

type MobileAppBarProps = {
  /** Shows a close button for pages that have no bottom bar. */
  closeHref?: string;
};

/** Mobile/tablet only — desktop shell is unchanged. */
export default function MobileAppBar({ closeHref }: MobileAppBarProps) {
  const pathname = usePathname();
  const { visibleModules } = useSettings();
  const user = useCurrentUser();
  const isSettings =
    pathname === '/settings' || pathname.startsWith('/settings/');
  const title = isSettings
    ? 'Settings'
    : (visibleModules.find((module) => isModuleNavActive(module, pathname))
        ?.shortName ?? 'Veyron');

  return (
    <header className="sticky top-0 z-30 flex shrink-0 items-center justify-between gap-3 bg-background px-4 pb-2 pt-[calc(0.5rem+env(safe-area-inset-top))] lg:hidden">
      <p className="min-w-0 truncate text-xl font-bold tracking-tight text-foreground">
        {title}
      </p>

      {closeHref ? (
        <Link
          href={closeHref}
          aria-label="Close"
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-card text-foreground"
        >
          <X className="size-5" aria-hidden />
        </Link>
      ) : (
        <Link
          href="/settings"
          aria-label="Open settings"
          aria-current={isSettings ? 'page' : undefined}
          onTouchStart={() => prefetchLazyPage('settings')}
          onFocus={() => prefetchLazyPage('settings')}
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-full"
        >
          {user.isLoading ? (
            <span className="size-9 rounded-full bg-muted" />
          ) : (
            <UserAvatar
              name={user.name}
              email={user.email}
              avatar={user.avatar}
              size={36}
            />
          )}
        </Link>
      )}
    </header>
  );
}
