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
};

const SidebarContext = createContext<SidebarContextValue | null>(null);

export function SidebarProvider({ children }: { children: React.ReactNode }) {
  const [pinned, setPinnedState] = useState(false);

  useEffect(() => {
    setPinnedState(localStorage.getItem(SIDEBAR_PINNED_KEY) === 'true');
  }, []);

  const setPinned = useCallback((next: boolean) => {
    setPinnedState(next);
    localStorage.setItem(SIDEBAR_PINNED_KEY, String(next));
  }, []);

  const pin = useCallback(() => setPinned(true), [setPinned]);
  const unpin = useCallback(() => setPinned(false), [setPinned]);

  const value = useMemo(
    () => ({ pinned, setPinned, pin, unpin }),
    [pinned, setPinned, pin, unpin],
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
