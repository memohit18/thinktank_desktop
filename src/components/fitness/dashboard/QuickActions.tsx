'use client';

import Link from 'next/link';
import {
  Droplets,
  LineChart,
  Salad,
  Sparkles,
  UtensilsCrossed,
  Zap,
} from 'lucide-react';

const HOME_ACTIONS = [
  {
    href: '/fitness/meals',
    label: 'Log meals',
    icon: UtensilsCrossed,
  },
  {
    href: '/fitness/workout',
    label: 'Workout',
    icon: Zap,
  },
  {
    href: '/fitness/diet',
    label: 'View diet',
    icon: Salad,
  },
  {
    href: '/fitness/meals',
    label: 'Hydration',
    icon: Droplets,
  },
] as const;

const FULL_EXTRA = [
  {
    href: '/fitness/progress',
    label: 'Progress',
    icon: LineChart,
  },
  {
    href: '/fitness/transformation',
    label: 'Transformation',
    icon: Sparkles,
  },
] as const;

type QuickActionsProps = {
  /** Home uses the compact 4-action grid next to Today's Score. */
  variant?: 'home' | 'full';
};

export default function QuickActions({ variant = 'full' }: QuickActionsProps) {
  const actions =
    variant === 'home' ? HOME_ACTIONS : [...HOME_ACTIONS, ...FULL_EXTRA];

  return (
    <section className="flex h-full flex-col rounded-xl border border-border bg-card p-3 sm:p-3.5">
      <div className="mb-2">
        <h3 className="text-sm font-semibold text-foreground">Quick Actions</h3>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Jump into the next execution step.
        </p>
      </div>
      <div
        className={`grid flex-1 gap-1.5 ${
          variant === 'home'
            ? 'grid-cols-2 content-center'
            : 'grid-cols-2 sm:grid-cols-3'
        }`}
      >
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={`${action.href}-${action.label}`}
              href={action.href}
              className="flex items-center gap-2 rounded-lg border border-border bg-background px-2.5 py-2 text-xs font-medium text-foreground transition hover:bg-muted/40 sm:text-sm lg:text-xs xl:text-sm"
            >
              <Icon className="size-3.5 shrink-0 text-accent" />
              {action.label}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
