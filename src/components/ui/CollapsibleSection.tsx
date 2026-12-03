'use client';
import Button from '@/components/ui/Button';

import { useId, useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

type CollapsibleSectionProps = {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  contentClassName?: string;
};

export default function CollapsibleSection({
  title,
  children,
  defaultOpen = true,
  open: openProp,
  onOpenChange,
  className = '',
  contentClassName = '',
}: CollapsibleSectionProps) {
  const reactId = useId();
  const panelId = `collapsible-panel-${reactId}`;
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const isControlled = openProp !== undefined;
  const open = isControlled ? openProp : uncontrolledOpen;

  const setOpen = (next: boolean) => {
    if (!isControlled) {
      setUncontrolledOpen(next);
    }
    onOpenChange?.(next);
  };

  return (
    <section className={className}>
      <Button variant="none" debounce={false}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between gap-2 rounded-md px-1 py-1 text-left transition-colors hover:bg-muted/50"
      >
        <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          {title}
        </span>
        <ChevronDown
          className={`size-3.5 shrink-0 text-muted-foreground transition-transform duration-200 ${
            open ? 'rotate-0' : '-rotate-90'
          }`}
          aria-hidden
        />
      </Button>

      {open ? (
        <div id={panelId} className={contentClassName || 'mt-2'}>
          {children}
        </div>
      ) : null}
    </section>
  );
}
