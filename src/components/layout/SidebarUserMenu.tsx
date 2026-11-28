'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { SlidersHorizontal } from 'lucide-react';
import UserAvatar from '@/components/layout/UserAvatar';
import { clearAuthTokens, getAccessToken } from '@/lib/auth/cookies';
import { clearRefreshTimer } from '@/lib/auth/refreshToken';
import { decodeTokenPayload } from '@/lib/auth/token';
import { prefetchLazyPage } from '@/lib/lazy/pages';
import { useGetProfileQuery } from '@/lib/services/profileApi';

type SidebarUserMenuProps = {
  collapsed?: boolean;
};

export default function SidebarUserMenu({ collapsed = false }: SidebarUserMenuProps) {
  const router = useRouter();
  const pathname = usePathname();
  const menuRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const { data: profile, isLoading } = useGetProfileQuery();

  const token = getAccessToken();
  const tokenPayload = token ? decodeTokenPayload(token) : null;
  const fallbackName = tokenPayload?.email?.split('@')[0] ?? 'User';
  const displayName = profile?.name || fallbackName;
  const profileData = profile ?? {
    name: displayName,
    email: tokenPayload?.email ?? 'user@veyron.com',
    phone: null,
    avatar: null,
    role: tokenPayload?.role ?? 'user',
  };

  const roleBadge = (profileData.role || 'user').charAt(0).toUpperCase();
  const isSettingsActive =
    pathname === '/settings' || pathname.startsWith('/settings/');

  useEffect(() => {
    if (!open) return;

    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  function handleSignOut() {
    clearAuthTokens();
    clearRefreshTimer();
    router.push('/');
  }

  return (
    <div ref={menuRef} className="relative">
      {open ? (
        <div
          className={`absolute z-50 mb-2 w-64 rounded-xl border border-sidebar-border bg-card p-3 shadow-lg ${
            collapsed ? 'bottom-0 left-full ml-2' : 'bottom-full left-0 mb-2 w-full'
          }`}
        >
          <div className="flex items-start gap-3 border-b border-border pb-3">
            <UserAvatar
              name={profileData.name}
              email={profileData.email}
              avatar={profileData.avatar}
              size={44}
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-foreground">
                {profileData.name}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {profileData.email}
              </p>
            </div>
          </div>
          <dl className="mt-3 space-y-2 text-xs">
            <div>
              <dt className="text-muted-foreground">Phone</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {profileData.phone ?? 'Not provided'}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Role</dt>
              <dd className="mt-0.5 font-medium capitalize text-foreground">
                {profileData.role}
              </dd>
            </div>
          </dl>
          <button
            type="button"
            onClick={handleSignOut}
            className="mt-3 w-full rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm font-medium text-red-500 transition-colors hover:bg-red-500/20"
          >
            Sign out
          </button>
        </div>
      ) : null}

      <div
        className={`flex items-center ${
          collapsed ? 'justify-center' : 'gap-2.5'
        }`}
      >
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          title={displayName}
          className={`flex min-w-0 flex-1 items-center rounded-2xl text-left transition-colors hover:bg-sidebar-hover-bg ${
            collapsed ? 'justify-center p-1.5' : 'gap-3 px-2 py-1.5'
          }`}
        >
          <span className="relative shrink-0">
            {profile || !isLoading ? (
              <UserAvatar
                name={profileData.name}
                email={profileData.email}
                avatar={profileData.avatar}
                size={36}
              />
            ) : (
              <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-muted-foreground">
                {isLoading ? '…' : displayName.charAt(0).toUpperCase()}
              </div>
            )}
            <span
              aria-hidden
              className="absolute -bottom-0.5 -left-0.5 flex size-4 items-center justify-center rounded-full bg-sidebar-logo-bg text-[9px] font-bold text-white ring-2 ring-sidebar-bg"
            >
              {roleBadge}
            </span>
          </span>

          {!collapsed ? (
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-sidebar-brand">
                {isLoading ? 'Loading...' : displayName}
              </span>
              <span className="block truncate text-xs text-sidebar-muted">
                {profileData.email}
              </span>
            </span>
          ) : null}
        </button>

        {!collapsed ? (
          <Link
            href="/settings"
            title="Settings"
            aria-label="Settings"
            onMouseEnter={() => prefetchLazyPage('settings')}
            onFocus={() => prefetchLazyPage('settings')}
            onClick={(event) => {
              if (isSettingsActive) {
                event.preventDefault();
                event.stopPropagation();
              }
            }}
            className={`inline-flex size-8 shrink-0 items-center justify-center rounded-xl transition-colors ${
              isSettingsActive
                ? 'bg-panel-elevated text-sidebar-brand'
                : 'text-sidebar-muted hover:bg-sidebar-hover-bg hover:text-sidebar-hover-fg'
            }`}
          >
            <SlidersHorizontal className="size-4" />
          </Link>
        ) : null}
      </div>
    </div>
  );
}
