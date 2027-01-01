'use client';

import { useEffect } from 'react';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import AppSidebar from '@/components/layout/AppSidebar';
import BottomNav from '@/components/layout/BottomNav';
import FitnessBottomNav from '@/components/layout/FitnessBottomNav';
import MobileAppBar from '@/components/layout/MobileAppBar';
import RouteKeepAlive from '@/components/layout/RouteKeepAlive';
import { useIsMobileNav } from '@/hooks/useIsMobileNav';
import { getMobileChrome } from '@/lib/navigation/portalModules';
import { rememberPageBeforeSettings } from '@/lib/navigation/settingsPages';
import { useSettings } from '@/providers/SettingsProvider';
import { useSidebar } from '@/providers/SidebarProvider';

// One coach for the whole fitness module. It lives outside RouteKeepAlive, which
// would otherwise hide it or mount a separate copy for each page.
const FloatingCoach = dynamic(
  () => import('@/components/fitness/coach/FloatingCoach'),
  { ssr: false },
);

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
  const { pinned, unpin } = useSidebar();
  const { settings, isModuleEnabled } = useSettings();
  const pathname = usePathname();
  const isMobileNav = useIsMobileNav();
  useEffect(() => rememberPageBeforeSettings(pathname), [pathname]);
  const fixedViewport = isFixedViewportRoute(pathname);
  const mobileChrome = getMobileChrome(pathname);
  const inFitness =
    pathname.startsWith('/fitness/') && isModuleEnabled('fitforge');
  // Home has its own greeting in place of the top bar.
  const hidesTopBar = mobileChrome === 'workspace' || pathname === '/dashboard';
  const sidebarFixed = settings.workspace.sidebarMode === 'fixed';
  const centered =
    settings.workspace.contentAlignment === 'centered' && !fixedViewport;
  const sidebarExpanded = sidebarFixed || pinned;

  // Desktop padding only — phones use the full width and the bottom bar.
  const sidebarPad = sidebarExpanded ? 'lg:pl-[18.5rem]' : 'lg:pl-[6.25rem]';

  return (
    <div
      className={`overflow-x-hidden bg-background transition-[padding] duration-200 ${
        fixedViewport ? 'h-dvh overflow-hidden' : 'min-h-dvh'
      } ${sidebarPad}`}
    >
      <AppSidebar />

      <div
        onPointerDown={() => {
          if (!isMobileNav && !sidebarFixed) unpin();
        }}
        className={`flex min-w-0 flex-col pb-[calc(var(--bottom-nav-h,0px)+env(safe-area-inset-bottom))] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] ${
          fixedViewport ? 'h-dvh min-h-0 overflow-hidden' : 'min-h-dvh'
        } ${
          hidesTopBar
            ? 'max-lg:pt-[env(safe-area-inset-top)]'
            : ''
        }`}
      >
        {hidesTopBar ? null : <MobileAppBar inFitness={inFitness} />}

        <div
          className={`min-w-0 flex-1 sm:px-4 sm:py-4 ${
            mobileChrome === 'workspace' ? '' : 'max-sm:px-5 max-sm:pb-3'
          } ${
            fixedViewport ? 'flex min-h-0 flex-col overflow-hidden' : ''
          }`}
        >
          <div
            className={`min-w-0 ${
              centered ? 'mx-auto w-full max-w-6xl' : ''
            } ${
              fixedViewport
                ? `flex h-full min-h-0 flex-col overflow-hidden ${
                    // Room for strips that scroll to the screen edge.
                    mobileChrome === 'workspace' ? '' : 'max-sm:-mx-5 max-sm:px-5'
                  }`
                : ''
            }`}
          >
            <RouteKeepAlive>{children}</RouteKeepAlive>
          </div>
        </div>
      </div>

      {pathname.startsWith('/fitness') ? <FloatingCoach /> : null}

      {inFitness ? (
        <FitnessBottomNav />
      ) : mobileChrome === 'tabs' ? (
        <BottomNav />
      ) : null}
    </div>
  );
}
