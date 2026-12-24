'use client';
import Button from '@/components/ui/Button';

import { Menu } from 'lucide-react';
import { useSidebar } from '@/providers/SidebarProvider';

/** Mobile/tablet only — desktop shell is unchanged. */
export default function MobileAppBar() {
  const { toggleMobile } = useSidebar();

  return (
    <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-border bg-background/95 px-3 pb-3 pt-[calc(0.75rem+env(safe-area-inset-top))] backdrop-blur supports-[backdrop-filter]:bg-background/80 lg:hidden">
      <Button variant="none" debounce={false}
        type="button"
        onClick={toggleMobile}
        aria-label="Open navigation"
        className="inline-flex size-10 items-center justify-center rounded-xl border border-border bg-card text-foreground transition-colors hover:bg-muted"
      >
        <Menu className="size-5" />
      </Button>
      <div className="min-w-0">
        <p className="truncate text-sm font-bold text-foreground">Veyron</p>
        <p className="truncate text-[11px] text-muted-foreground">Portal</p>
      </div>
    </header>
  );
}
