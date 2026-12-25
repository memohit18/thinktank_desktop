'use client';

import Link from 'next/link';
import { useHomeShortcuts } from '@/hooks/useHomeShortcuts';
import type { HomeShortcut } from '@/lib/navigation/homeShortcuts';

const TILE_COLOR: Record<HomeShortcut['tone'], string> = {
  accent: 'bg-accent text-accent-foreground',
  sky: 'bg-pastel-sky',
  lavender: 'bg-pastel-lavender',
  peach: 'bg-pastel-peach',
  soft: 'bg-card',
};

/** One-tap shortcuts, picked in Settings, Home shortcuts. */
export default function QuickAccess() {
  const { onHome } = useHomeShortcuts();
  if (!onHome.length) return null;

  return (
    <nav aria-label="Quick access" className="flex flex-col gap-3">
      <h2 className="text-xl font-bold leading-[26px] tracking-[-0.3px]">
        Quick access
      </h2>
      <ul className="grid grid-cols-3 gap-2.5">
        {onHome.map(({ id, label, href, icon: Icon, tone }) => (
          <li key={id}>
            <Link
              href={href}
              className={`flex h-[104px] flex-col justify-between rounded-[1.375rem] p-3.5 text-sm font-semibold transition-transform active:scale-[0.97] ${TILE_COLOR[tone]}`}
            >
              <Icon className="size-6" aria-hidden />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
