'use client';
import Button from '@/components/ui/Button';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';
import UserAvatar from '@/components/layout/UserAvatar';
import { clearAuthTokens, getAccessToken } from '@/lib/auth/cookies';
import { clearRefreshTimer } from '@/lib/auth/refreshToken';
import { decodeTokenPayload } from '@/lib/auth/token';
import { prefetchLazyPage } from '@/lib/lazy/pages';
import { useGetProfileQuery } from '@/lib/services/profileApi';
import { useSettings } from '@/providers/SettingsProvider';

type SidebarUserMenuProps = {
  collapsed?: boolean;
};

export default function SidebarUserMenu({ collapsed = false }: SidebarUserMenuProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { setActiveSection } = useSettings();
  const { data: profile, isLoading } = useGetProfileQuery();

  const token = getAccessToken();
  const tokenPayload = token ? decodeTokenPayload(token) : null;
  const fallbackName = tokenPayload?.email?.split('@')[0] ?? 'User';
  const displayName = profile?.name || fallbackName;
  const email = profile?.email ?? tokenPayload?.email ?? 'user@veyron.com';
  const avatar = profile?.avatar ?? null;
  const isSettingsActive =
    pathname === '/settings' || pathname.startsWith('/settings/');

  function handleSignOut() {
    clearAuthTokens();
    clearRefreshTimer();
    router.push('/');
  }

  function openProfileSettings(
    event: React.MouseEvent<HTMLAnchorElement>,
  ) {
    setActiveSection('profile');
    prefetchLazyPage('settings');

    if (!isSettingsActive) return;

    event.preventDefault();
    const section = document.getElementById('settings-profile');
    section?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <div className="group/user relative">
      <div
        className={`relative flex items-center ${
          collapsed ? 'justify-center' : ''
        }`}
      >
        <Link
          href="/settings"
          title="Profile configuration"
          aria-label="Open profile configuration"
          aria-current={isSettingsActive ? 'page' : undefined}
          onMouseEnter={() => prefetchLazyPage('settings')}
          onFocus={() => prefetchLazyPage('settings')}
          onClick={openProfileSettings}
          className={`flex min-w-0 flex-1 items-center rounded-2xl text-left transition-colors hover:bg-sidebar-hover-bg ${
            collapsed ? 'justify-center p-1.5' : 'gap-3 px-2 py-2 pr-11'
          } ${isSettingsActive ? 'bg-sidebar-hover-bg' : ''}`}
        >
          {profile || !isLoading ? (
            <UserAvatar
              name={displayName}
              email={email}
              avatar={avatar}
              size={36}
            />
          ) : (
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-muted-foreground">
              {isLoading ? '…' : displayName.charAt(0).toUpperCase()}
            </div>
          )}

          {!collapsed ? (
            <span className="min-w-0 flex-1 truncate text-sm font-semibold text-sidebar-brand">
              {isLoading ? 'Loading...' : displayName}
            </span>
          ) : null}
        </Link>

        <Button variant="none" debounce={false}
          type="button"
          onClick={handleSignOut}
          title="Logout"
          aria-label="Logout"
          className={`group/logout absolute inline-flex h-8 items-center justify-center overflow-hidden rounded-full border border-sidebar-border/70 bg-sidebar-bg text-sidebar-muted opacity-0 pointer-events-none shadow-sm transition-all duration-200 ease-out focus-visible:opacity-100 focus-visible:pointer-events-auto group-hover/user:opacity-100 group-hover/user:pointer-events-auto hover:border-red-500/40 hover:bg-red-500/15 hover:text-red-400 ${
            collapsed
              ? '-right-1 -top-1 size-8'
              : 'right-1.5 top-1/2 w-8 -translate-y-1/2 hover:w-[4.75rem]'
          }`}
        >
          <LogOut
            className="size-3.5 shrink-0 transition-all duration-200 ease-out group-hover/logout:mr-0 group-hover/logout:w-0 group-hover/logout:scale-75 group-hover/logout:opacity-0"
            strokeWidth={2.25}
            aria-hidden
          />
          {!collapsed ? (
            <span className="absolute inset-0 flex items-center justify-center text-xs font-semibold tracking-wide opacity-0 transition-opacity duration-200 ease-out group-hover/logout:opacity-100">
              Logout
            </span>
          ) : null}
        </Button>
      </div>
    </div>
  );
}
