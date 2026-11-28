'use client';

import { usePathname } from 'next/navigation';
import AppSidebar from '@/components/layout/AppSidebar';
import RouteKeepAlive from '@/components/layout/RouteKeepAlive';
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
  const { pinned, unpin } = useSidebar();
  const { settings } = useSettings();
  const pathname = usePathname();
  const fixedViewport = isFixedViewportRoute(pathname);
  const sidebarFixed = settings.workspace.sidebarMode === 'fixed';
  const centered =
    settings.workspace.contentAlignment === 'centered' && !fixedViewport;
  const sidebarExpanded = sidebarFixed || pinned;
  const sidebarPad = sidebarExpanded ? 'pl-[18.5rem]' : 'pl-[6.25rem]';

  return (
    <div
      className={`bg-background transition-[padding] duration-200 ${
        fixedViewport ? 'h-screen overflow-hidden' : 'min-h-screen'
      } ${sidebarPad}`}
    >
      <AppSidebar />

      <div
        onPointerDown={() => {
          if (!sidebarFixed) unpin();
        }}
        className={`px-4 py-4 pr-4 ${
          fixedViewport ? 'h-screen min-h-0 overflow-hidden' : 'min-h-screen'
        }`}
      >
        <div
          className={`min-w-0 ${
            centered ? 'mx-auto w-full max-w-6xl' : ''
          } ${
            fixedViewport ? 'flex h-full min-h-0 flex-col overflow-hidden' : ''
          }`}
        >
          <RouteKeepAlive>{children}</RouteKeepAlive>
        </div>
      </div>
    </div>
  );
}
