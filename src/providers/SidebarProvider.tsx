'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

const SIDEBAR_PINNED_KEY = 'veyron-sidebar-pinned';

type SidebarContextValue = {
  pinned: boolean;
  setPinned: (pinned: boolean) => void;
  pin: () => void;
  unpin: () => void;
  mobileOpen: boolean;
  openMobile: () => void;
  closeMobile: () => void;
  toggleMobile: () => void;
};

const SidebarContext = createContext<SidebarContextValue | null>(null);

export function SidebarProvider({ children }: { children: React.ReactNode }) {
  const [pinned, setPinnedState] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setPinnedState(localStorage.getItem(SIDEBAR_PINNED_KEY) === 'true');
  }, []);

  const setPinned = useCallback((next: boolean) => {
    setPinnedState(next);
    localStorage.setItem(SIDEBAR_PINNED_KEY, String(next));
  }, []);

  const pin = useCallback(() => setPinned(true), [setPinned]);
  const unpin = useCallback(() => setPinned(false), [setPinned]);
  const openMobile = useCallback(() => setMobileOpen(true), []);
  const closeMobile = useCallback(() => setMobileOpen(false), []);
  const toggleMobile = useCallback(
    () => setMobileOpen((current) => !current),
    [],
  );

  const value = useMemo(
    () => ({
      pinned,
      setPinned,
      pin,
      unpin,
      mobileOpen,
      openMobile,
      closeMobile,
      toggleMobile,
    }),
    [
      pinned,
      setPinned,
      pin,
      unpin,
      mobileOpen,
      openMobile,
      closeMobile,
      toggleMobile,
    ],
  );

  return (
    <SidebarContext.Provider value={value}>{children}</SidebarContext.Provider>
  );
}

export function useSidebar() {
  const context = useContext(SidebarContext);

  if (!context) {
    throw new Error('useSidebar must be used within SidebarProvider');
  }

  return context;
}

export default SidebarProvider;
