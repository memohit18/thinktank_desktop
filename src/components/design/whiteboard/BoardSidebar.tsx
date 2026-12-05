'use client';

import { useSyncExternalStore, type ReactNode } from 'react';
import { ChevronsLeft, LayoutGrid, SlidersHorizontal } from 'lucide-react';
import Button from '@/components/ui/Button';

const STORAGE_KEY = 'veyron.design.sidebar-open';
const CHANGE_EVENT = 'veyron:sidebar-open';

function readOpen(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function writeOpen(open: boolean) {
  try {
    window.localStorage.setItem(STORAGE_KEY, open ? '1' : '0');
  } catch {
    // ignore quota / private mode
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener('storage', onChange);
  };
}

/**
 * Left sidebar of the whiteboard. Collapsed by default to a slim rail so the
 * canvas gets the space; the open/closed choice is remembered per browser.
 */
export default function BoardSidebar({ children }: { children: ReactNode }) {
  // Booleans compare by value, so no caching is needed here.
  const open = useSyncExternalStore(subscribe, readOpen, () => false);

  if (!open) {
    const railButton =
      'flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground';
    return (
      <div className="flex w-11 shrink-0 flex-col items-center gap-1 border-r border-border bg-card py-2">
        <Button
          variant="none"
          type="button"
          title="Components"
          aria-label="Open components"
          onClick={() => writeOpen(true)}
          className={railButton}
        >
          <LayoutGrid className="size-4" />
        </Button>
        <Button
          variant="none"
          type="button"
          title="Properties"
          aria-label="Open properties"
          onClick={() => writeOpen(true)}
          className={railButton}
        >
          <SlidersHorizontal className="size-4" />
        </Button>
      </div>
    );
  }

  return (
    <div className="relative flex w-60 shrink-0 flex-col border-r border-border bg-card">
      <Button
        variant="none"
        type="button"
        title="Collapse sidebar"
        aria-label="Collapse sidebar"
        onClick={() => writeOpen(false)}
        className="absolute right-2 top-2 z-10 flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <ChevronsLeft className="size-4" />
      </Button>
      {children}
    </div>
  );
}
