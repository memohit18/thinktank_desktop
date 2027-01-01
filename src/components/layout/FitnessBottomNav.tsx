'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { LayoutGrid, X } from 'lucide-react';
import { usePathname } from 'next/navigation';
import SectionTiles from '@/components/layout/SectionTiles';
import {
  FITNESS_PHONE_TABS,
  isFitnessPhonePageActive,
} from '@/lib/fitness/navConfig';

const PANEL_ID = 'section-tiles';

/**
 * Takes the place of BottomNav inside Fitness: its five tabs, and a square
 * button for everything else. `data-bottom-nav` works as it does there.
 */
export default function FitnessBottomNav() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setIsOpen(false);
      toggleRef.current?.focus();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const close = () => setIsOpen(false);

  return (
    <>
      {isOpen ? (
        <div
          aria-hidden
          onClick={close}
          className="fixed inset-0 z-40 bg-black/75 lg:hidden"
        />
      ) : null}

      <nav
        data-bottom-nav
        aria-label="Fitness navigation"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-40 pb-[max(0.75rem,env(safe-area-inset-bottom))] pl-[calc(1rem+env(safe-area-inset-left))] pr-[calc(1rem+env(safe-area-inset-right))] lg:hidden"
      >
        <div className="pointer-events-auto mx-auto flex h-[4.25rem] max-w-md items-center gap-1 rounded-[1.875rem] bg-sidebar-bg p-[7px] shadow-[0_12px_28px_rgba(26,28,34,0.28)] dark:ring-1 dark:ring-sidebar-border">
          <button
            ref={toggleRef}
            type="button"
            aria-label="Other sections"
            aria-expanded={isOpen}
            aria-controls={isOpen ? PANEL_ID : undefined}
            onClick={() => setIsOpen((open) => !open)}
            className={`grid h-full w-[3.25rem] shrink-0 place-items-center rounded-[1.4375rem] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent ${
              isOpen
                ? 'bg-sidebar-active-bg text-sidebar-active-fg'
                : 'bg-[var(--sidebar-hover-bg)] text-[var(--sidebar-hover-fg)]'
            }`}
          >
            {isOpen ? (
              <X className="size-[22px]" aria-hidden />
            ) : (
              <LayoutGrid className="size-[22px]" aria-hidden />
            )}
          </button>

          {/* Right after its button, so that Tab goes from one to the other. */}
          {isOpen ? <SectionTiles id={PANEL_ID} onNavigate={close} /> : null}

          <ul className="flex h-full min-w-0 flex-1">
            {FITNESS_PHONE_TABS.map(({ id, label, icon: Icon, href }) => {
              const isActive = isFitnessPhonePageActive(href, pathname);
              return (
                <li key={id} className="h-full min-w-0 flex-1">
                  <Link
                    href={href}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={close}
                    className={`flex h-full flex-col items-center justify-center gap-[3px] rounded-[1.4375rem] text-[11px] font-semibold leading-[14px] outline-none max-[340px]:text-[10px] transition-colors focus-visible:ring-2 focus-visible:ring-accent ${
                      isActive && !isOpen
                        ? 'bg-sidebar-active-bg text-sidebar-active-fg'
                        : 'text-sidebar-text'
                    }`}
                  >
                    <Icon className="size-[21px] shrink-0" aria-hidden />
                    <span className="max-w-full truncate">{label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>
    </>
  );
}
