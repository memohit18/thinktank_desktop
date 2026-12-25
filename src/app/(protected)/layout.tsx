'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import PhoneSessionLoading from '@/components/auth/phone/PhoneSessionLoading';
import ProtectedShell from '@/components/layout/ProtectedShell';
import { handleSessionExpired } from '@/lib/auth/sessionExpiry';
import { useAuth } from '@/providers/AuthProvider';
import SettingsProvider from '@/providers/SettingsProvider';
import SidebarProvider from '@/providers/SidebarProvider';

/**
 * Authenticated app shell layout.
 * Sidebar modules are defined once in `@/lib/navigation/portalModules`.
 */
export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { isAuthenticated, isLoading, refreshSession } = useAuth();
  const retriedRefresh = useRef(false);

  useEffect(() => {
    if (isLoading || isAuthenticated) return;

    // One more refresh attempt before kicking to login (expired access +
    // still-valid refresh cookie is the common case after idle tabs).
    if (!retriedRefresh.current) {
      retriedRefresh.current = true;
      void refreshSession().then((ok) => {
        if (!ok) {
          handleSessionExpired({
            redirectPath: pathname || '/dashboard',
            reason: 'protected_layout_unauthenticated',
          });
        }
      });
      return;
    }

    handleSessionExpired({
      redirectPath: pathname || '/dashboard',
      reason: 'protected_layout_unauthenticated',
    });
  }, [isAuthenticated, isLoading, pathname, refreshSession]);

  if (isLoading || !isAuthenticated) {
    return (
      <>
        <div className="flex min-h-screen items-center justify-center bg-background text-muted-foreground max-lg:hidden">
          Checking session...
        </div>
        {/* Fades in late, so that quick page loads don't flash it. */}
        <div className="bg-background text-foreground [animation:session-loading-in_200ms_400ms_both] lg:hidden">
          <PhoneSessionLoading />
        </div>
      </>
    );
  }

  return (
    <SettingsProvider>
      <SidebarProvider>
        <ProtectedShell>{children}</ProtectedShell>
      </SidebarProvider>
    </SettingsProvider>
  );
}
