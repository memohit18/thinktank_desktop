'use client';
import Button from '@/components/ui/Button';

import { usePathname } from 'next/navigation';
import AppSidebar from '@/components/layout/AppSidebar';
import MobileAppBar from '@/components/layout/MobileAppBar';
import RouteKeepAlive from '@/components/layout/RouteKeepAlive';
import { useIsMobileNav } from '@/hooks/useIsMobileNav';
import { useSettings } from '@/providers/SettingsProvider';
import { useSidebar } from '@/providers/SidebarProvider';

function isFixedViewportRoute(pathname: string) {
  return (
    /^\/code\/[^/]+$/.test(pathname) ||
    pathname.startsWith('/fitness') ||
    pathname.startsWith('/career') ||
    pathname.startsWith('/design')
  );
}

export default function ProtectedShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const { pinned, unpin, mobileOpen, closeMobile } = useSidebar();
  const { settings } = useSettings();
  const pathname = usePathname();
  const isMobileNav = useIsMobileNav();
  const fixedViewport = isFixedViewportRoute(pathname);
  const sidebarFixed = settings.workspace.sidebarMode === 'fixed';
  const centered =
    settings.workspace.contentAlignment === 'centered' && !fixedViewport;
  const sidebarExpanded = sidebarFixed || pinned;

  // Desktop padding only — mobile uses full width + drawer.
  const sidebarPad = isMobileNav
    ? 'pl-0'
    : sidebarExpanded
      ? 'pl-[18.5rem]'
      : 'pl-[6.25rem]';

  return (
    <div
      className={`overflow-x-hidden bg-background transition-[padding] duration-200 ${
        fixedViewport ? 'h-dvh overflow-hidden' : 'min-h-dvh'
      } ${sidebarPad}`}
    >
      {mobileOpen ? (
        <Button variant="none" debounce={false}
          type="button"
          aria-label="Close navigation"
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={closeMobile}
        />
      ) : null}

      <AppSidebar />

      <div
        onPointerDown={() => {
          if (!isMobileNav && !sidebarFixed) unpin();
        }}
        className={`flex min-w-0 flex-col ${
          fixedViewport ? 'h-dvh min-h-0 overflow-hidden' : 'min-h-dvh'
        }`}
      >
        <MobileAppBar />

        <div
          className={`min-w-0 flex-1 px-3 py-3 sm:px-4 sm:py-4 ${
            fixedViewport ? 'flex min-h-0 flex-col overflow-hidden' : ''
          }`}
        >
          <div
            className={`min-w-0 ${
              centered ? 'mx-auto w-full max-w-6xl' : ''
            } ${
              fixedViewport
                ? 'flex h-full min-h-0 flex-col overflow-hidden'
                : ''
            }`}
          >
            <RouteKeepAlive>{children}</RouteKeepAlive>
          </div>
        </div>
      </div>
    </div>
  );
}
