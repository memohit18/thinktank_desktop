'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';

type ModuleTabsProps = {
  label: string;
  items: readonly {
    id: string;
    label: string;
    href: string;
    disabled?: boolean;
  }[];
  activeId: string;
};

/** Page tabs inside a module on phones and tablets. Desktop uses its left rail. */
export default function ModuleTabs({ label, items, activeId }: ModuleTabsProps) {
  const stripRef = useRef<HTMLElement>(null);

  // Bring the active tab into view. Observing size also covers keep-alive
  // pages, which are hidden (zero width) until they are shown.
  useEffect(() => {
    const strip = stripRef.current;
    if (!strip) return;
    const reveal = () => {
      const active = strip.querySelector<HTMLElement>('[aria-current="page"]');
      if (!active || strip.clientWidth === 0) return;
      const stripBox = strip.getBoundingClientRect();
      const box = active.getBoundingClientRect();
      strip.scrollLeft +=
        box.left + box.width / 2 - (stripBox.left + stripBox.width / 2);
    };
    reveal();
    const observer = new ResizeObserver(reveal);
    observer.observe(strip);
    return () => observer.disconnect();
  }, [activeId]);

  return (
    <nav
      ref={stripRef}
      aria-label={label}
      className="flex shrink-0 gap-2 overflow-x-auto pb-2 max-sm:-mx-5 max-sm:px-5 [scrollbar-width:none] lg:hidden [&::-webkit-scrollbar]:hidden"
    >
      {items.map((item) => {
        if (item.disabled) return null;
        const isActive = item.id === activeId;
        return (
          <Link
            key={item.id}
            href={item.href}
            aria-current={isActive ? 'page' : undefined}
            className={`inline-flex shrink-0 items-center rounded-full px-[15px] text-[13px] font-semibold transition-colors ${
              isActive
                ? 'bg-foreground text-background'
                : 'bg-card text-foreground/75'
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
