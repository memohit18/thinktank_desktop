'use client';
import Button from '@/components/ui/Button';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, Terminal, X } from 'lucide-react';
import SidebarUserMenu from '@/components/layout/SidebarUserMenu';
import { useIsMobileNav } from '@/hooks/useIsMobileNav';
import { prefetchPortalModule } from '@/lib/lazy/pages';
import {
  groupPortalModules,
  isModuleNavActive,
} from '@/lib/navigation/portalModules';
import { useSidebar } from '@/providers/SidebarProvider';
import { useSettings } from '@/providers/SettingsProvider';

export default function AppSidebar() {
  const pathname = usePathname();
  const { pinned, pin, mobileOpen, closeMobile } = useSidebar();
  const { settings, visibleModules } = useSettings();
  const isMobileNav = useIsMobileNav();
  const [isHovered, setIsHovered] = useState(false);
  const [query, setQuery] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);

  const sidebarFixed = settings.workspace.sidebarMode === 'fixed';
  // Mobile drawer is always fully expanded when open.
  const expanded =
    isMobileNav || sidebarFixed || pinned || isHovered;
  const collapsed = !expanded;
  const isOverlay = !isMobileNav && !sidebarFixed && expanded && !pinned;

  const normalizedQuery = query.trim().toLowerCase();

  const filteredModules = useMemo(() => {
    if (!normalizedQuery) return visibleModules;
    return visibleModules.filter(
      (module) =>
        module.name.toLowerCase().includes(normalizedQuery) ||
        module.description.toLowerCase().includes(normalizedQuery),
    );
  }, [normalizedQuery, visibleModules]);

  const groupedItems = useMemo(
    () => groupPortalModules(filteredModules),
    [filteredModules],
  );

  useEffect(() => {
    closeMobile();
  }, [pathname, closeMobile]);

  useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [mobileOpen]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (isMobileNav) {
          // focus search inside drawer
        } else if (!sidebarFixed && !pinned) {
          pin();
        }
        window.setTimeout(() => searchRef.current?.focus(), 0);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMobileNav, pin, pinned, sidebarFixed]);

  return (
    <aside
      onMouseEnter={() => {
        if (!isMobileNav && !sidebarFixed) setIsHovered(true);
      }}
      onMouseLeave={() => {
        if (!isMobileNav && !sidebarFixed) setIsHovered(false);
      }}
      onPointerDown={() => {
        if (!isMobileNav && !sidebarFixed) pin();
      }}
      aria-label="Primary navigation"
      aria-hidden={isMobileNav && !mobileOpen}
      className={`fixed z-50 flex flex-col border border-sidebar-border bg-sidebar-bg transition-[width,transform,box-shadow] duration-200 ui-shell ${
        // Mobile: off-canvas drawer
        isMobileNav
          ? `inset-y-0 left-0 w-[min(17rem,88vw)] rounded-none border-y-0 border-l-0 pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pt-[env(safe-area-inset-top)] ${
              mobileOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
            }`
          : // Desktop: existing floating rail (unchanged)
            `bottom-4 left-4 top-4 ${
              expanded ? 'w-[17rem]' : 'w-[4.75rem]'
            } ${isOverlay ? 'shadow-2xl' : ''}`
      }`}
    >
      <div
        className={`flex items-center ${
          collapsed ? 'justify-center px-2 py-5' : 'gap-3 px-5 pb-3 pt-5'
        }`}
      >
        <Link
          href="/dashboard"
          className={`flex min-w-0 flex-1 items-center ${collapsed ? '' : 'gap-3'}`}
          title="Veyron"
          onClick={() => {
            if (isMobileNav) closeMobile();
          }}
        >
          <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-sidebar-logo-bg text-sm font-bold text-white">
            <Terminal className="size-5 text-white" />
          </div>
          {!collapsed ? (
            <div className="min-w-0">
              <p className="truncate text-base font-bold text-sidebar-brand">
                Veyron
              </p>
              <p className="truncate text-xs text-sidebar-muted">Portal</p>
            </div>
          ) : null}
        </Link>

        {isMobileNav ? (
          <Button variant="none" debounce={false}
            type="button"
            aria-label="Close navigation"
            onClick={closeMobile}
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl text-sidebar-text transition-colors hover:bg-sidebar-hover-bg hover:text-sidebar-hover-fg"
          >
            <X className="size-4" />
          </Button>
        ) : null}
      </div>

      <div className={`shrink-0 ${collapsed ? 'px-2 pb-3' : 'px-3 pb-4'}`}>
        {collapsed ? (
          <Button variant="none" debounce={false}
            type="button"
            title="Quick jump (⌘K)"
            onClick={() => {
              if (!sidebarFixed) pin();
              window.setTimeout(() => searchRef.current?.focus(), 0);
            }}
            className="flex w-full items-center justify-center rounded-2xl border border-sidebar-border bg-panel-elevated/60 py-2.5 text-sidebar-text transition-colors hover:bg-sidebar-hover-bg hover:text-sidebar-hover-fg"
          >
            <Search className="size-4" />
          </Button>
        ) : (
          <label className="relative block">
            <span className="sr-only">Quick jump</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-sidebar-muted" />
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Quick jump..."
              className="w-full rounded-2xl border border-sidebar-border bg-panel-elevated/70 py-2.5 pl-9 pr-14 text-sm text-sidebar-brand outline-none transition placeholder:text-sidebar-muted focus:border-sidebar-active-border"
            />
            <kbd className="pointer-events-none absolute right-2.5 top-1/2 inline-flex -translate-y-1/2 items-center rounded-md border border-sidebar-border bg-sidebar-bg px-1.5 py-0.5 text-[10px] font-semibold text-sidebar-muted">
              ⌘K
            </kbd>
          </label>
        )}
      </div>

      <nav
        className={`min-h-0 flex-1 overflow-y-auto overflow-x-hidden ${
          collapsed ? 'px-2' : 'px-3'
        }`}
      >
        {groupedItems.length === 0 ? (
          <p className="px-2 py-3 text-xs text-sidebar-muted">
            {collapsed ? '—' : 'No matches'}
          </p>
        ) : (
          groupedItems.map((group, groupIndex) => (
            <div
              key={group.id}
              className={
                groupIndex > 0 ? 'mt-3 border-t border-sidebar-border pt-3' : ''
              }
            >
              {!collapsed ? (
                <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-sidebar-muted">
                  {group.label}
                </p>
              ) : null}

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = isModuleNavActive(item, pathname);

                  return (
                    <Link
                      key={item.id}
                      href={item.href}
                      title={collapsed ? item.name : undefined}
                      onMouseEnter={() => prefetchPortalModule(item.id)}
                      onFocus={() => prefetchPortalModule(item.id)}
                      onClick={(event) => {
                        if (isActive) {
                          event.preventDefault();
                          event.stopPropagation();
                        }
                        if (isMobileNav) closeMobile();
                      }}
                      className={`flex items-center rounded-2xl text-sm transition-colors ${
                        collapsed
                          ? 'justify-center px-0 py-3'
                          : 'gap-3 px-3.5 py-2.5'
                      } ${
                        isActive
                          ? 'sidebar-link-active'
                          : 'font-medium text-sidebar-text hover:bg-sidebar-hover-bg hover:text-sidebar-hover-fg'
                      }`}
                    >
                      <Icon className="size-5 shrink-0" />
                      {!collapsed ? (
                        <span className="truncate">{item.name}</span>
                      ) : null}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </nav>

      <div
        className={`shrink-0 border-t border-sidebar-border ${
          collapsed ? 'p-2' : 'px-3 py-3'
        }`}
      >
        <SidebarUserMenu collapsed={collapsed} />
      </div>
    </aside>
  );
}
