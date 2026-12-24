'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, type ReactNode } from 'react';
import { User } from 'lucide-react';
import {
  FITNESS_MODULE_NAV_ITEMS,
  FITNESS_SETUP_NAV_ITEMS,
  type FitnessModuleNavId,
} from '@/lib/fitness/navConfig';

type FitnessModuleShellProps = {
  children: ReactNode;
  activeNav?: FitnessModuleNavId;
  mode?: 'default' | 'setup';
  setupMeta?: {
    step: number;
    total: number;
  };
  footer?: ReactNode;
  progressPercent?: number;
};

// Footer heights of all mounted shells (including hidden keep-alive copies).
const footerHeights = new Map<object, number>();

function publishFooterHeight() {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  let largest = 0;
  footerHeights.forEach((height) => {
    if (height > largest) largest = height;
  });
  if (largest > 0) {
    root.style.setProperty('--fitness-footer-h', `${largest}px`);
  } else {
    root.style.removeProperty('--fitness-footer-h');
  }
}

export default function FitnessModuleShell({
  children,
  activeNav = 'transformation',
  mode = 'default',
  setupMeta,
  footer,
  progressPercent,
}: FitnessModuleShellProps) {
  const pathname = usePathname();
  const footerRef = useRef<HTMLDivElement>(null);
  const navStripRef = useRef<HTMLDivElement>(null);
  const hasFooter = Boolean(footer);

  // Bring the active tab into view on phones. Observing size also covers
  // keep-alive pages, which are hidden (zero width) until they are shown.
  useEffect(() => {
    const strip = navStripRef.current;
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
  }, [pathname]);

  // Publish the footer height so the floating coach and toasts can sit above it.
  useEffect(() => {
    const el = footerRef.current;
    if (!hasFooter || !el) return;
    const key = {};
    const update = () => {
      footerHeights.set(key, el.offsetHeight);
      publishFooterHeight();
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => {
      observer.disconnect();
      footerHeights.delete(key);
      publishFooterHeight();
    };
  }, [hasFooter]);

  const navItems =
    mode === 'setup' ? FITNESS_SETUP_NAV_ITEMS : FITNESS_MODULE_NAV_ITEMS;

  const resolvedActiveNav =
    mode === 'setup'
      ? 'setup'
      : pathname.startsWith('/fitness/setup')
        ? 'setup'
        : activeNav;

  return (
    <div className="flex h-full min-h-0 overflow-hidden bg-background">
      <aside className="hidden h-full w-56 shrink-0 flex-col overflow-hidden border-r border-border bg-card/50 p-4 lg:flex">
        <div className="mb-8">
          <p className="text-lg font-bold text-accent">Fitness</p>
          <p className="text-[10px] uppercase tracking-widest text-muted-foreground">
            {mode === 'setup' ? 'Setup Mode' : 'Transformation Engine'}
          </p>
        </div>

        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.id === resolvedActiveNav;

            if (item.disabled) {
              return (
                <span
                  key={item.id}
                  className="flex cursor-not-allowed items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground/50"
                >
                  <Icon className="size-4" />
                  {item.label}
                </span>
              );
            }

            return (
              <Link
                key={item.id}
                href={item.href}
                onClick={(event) => {
                  if (pathname === item.href) {
                    event.preventDefault();
                    event.stopPropagation();
                  }
                }}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-accent text-accent-foreground shadow-[0_0_20px_var(--neon-glow)] dark:text-black'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                <Icon className="size-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto rounded-xl border border-border bg-muted/30 p-3">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-full bg-accent/15 text-accent">
              <User className="size-4" />
            </div>
            <div>
              <p className="text-xs font-semibold text-foreground">
                {mode === 'setup' ? 'Onboarding' : 'Active Plan'}
              </p>
              <p className="text-[10px] text-muted-foreground">
                {mode === 'setup' && setupMeta
                  ? `Step ${setupMeta.step} of ${setupMeta.total}`
                  : 'AI transformation roadmap'}
              </p>
            </div>
          </div>
        </div>
      </aside>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        {typeof progressPercent === 'number' ? (
          <div className="h-1 overflow-hidden bg-muted">
            <div
              className="h-full bg-gradient-to-r from-accent via-accent/70 to-accent transition-all duration-500 ease-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        ) : null}

        {/* Mobile/tablet module nav — desktop keeps the left rail above. */}
        <div className="shrink-0 border-b border-border px-1 pb-2 lg:hidden">
          <div ref={navStripRef} className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = item.id === resolvedActiveNav;
              if (item.disabled) return null;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-accent text-accent-foreground dark:text-black'
                      : 'bg-muted/60 text-muted-foreground'
                  }`}
                >
                  <Icon className="size-3.5" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <div
            data-fitness-scroll
            className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-0 pt-3 pb-24 sm:px-6 sm:pt-6 lg:px-8 lg:py-8"
          >
            <div className="mx-auto w-full max-w-6xl">{children}</div>
          </div>
          {footer ? (
            <div ref={footerRef} className="shrink-0">
              {footer}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
