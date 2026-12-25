'use client';

import { useState, useSyncExternalStore } from 'react';
import { Background, BackgroundVariant, Panel } from '@xyflow/react';
import { Grid3x3 } from 'lucide-react';
import Button from '@/components/ui/Button';

export type BoardPattern = 'dots' | 'grid' | 'cross' | 'plain';
export type BoardShade = 'light' | 'medium' | 'dark';
export type BoardBackgroundPref = { pattern: BoardPattern; shade: BoardShade };

const STORAGE_KEY = 'veyron.design.board-background';
const CHANGE_EVENT = 'veyron:board-background';
const DEFAULT_PREF: BoardBackgroundPref = { pattern: 'dots', shade: 'medium' };

/** The canvas is always white, so these colors are fixed (not theme-based). */
export const BOARD_CANVAS_COLOR = '#ffffff';
const SHADE_COLOR: Record<BoardShade, string> = {
  light: '#e2e8f0',
  medium: '#cbd5e1',
  dark: '#94a3b8',
};

export const PATTERNS: { id: BoardPattern; label: string }[] = [
  { id: 'dots', label: 'Dots' },
  { id: 'grid', label: 'Grid' },
  { id: 'cross', label: 'Cross' },
  { id: 'plain', label: 'Plain' },
];
export const SHADES: { id: BoardShade; label: string }[] = [
  { id: 'light', label: 'Light' },
  { id: 'medium', label: 'Medium' },
  { id: 'dark', label: 'Dark' },
];

// --- preference store (localStorage, shared by every board) ---------------

let cachedRaw: string | null | undefined;
let cachedPref: BoardBackgroundPref = DEFAULT_PREF;

function readPref(): BoardBackgroundPref {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return DEFAULT_PREF;
  }
  // Same string → same object, so useSyncExternalStore doesn't loop.
  if (raw === cachedRaw) return cachedPref;
  cachedRaw = raw;
  try {
    const parsed = raw ? (JSON.parse(raw) as Partial<BoardBackgroundPref>) : {};
    cachedPref = {
      pattern: PATTERNS.some((p) => p.id === parsed.pattern)
        ? (parsed.pattern as BoardPattern)
        : DEFAULT_PREF.pattern,
      shade: SHADES.some((s) => s.id === parsed.shade)
        ? (parsed.shade as BoardShade)
        : DEFAULT_PREF.shade,
    };
  } catch {
    cachedPref = DEFAULT_PREF;
  }
  return cachedPref;
}

function writePref(pref: BoardBackgroundPref) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(pref));
  } catch {
    // ignore quota / private mode
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener('storage', onChange); // other tabs
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener('storage', onChange);
  };
}

export function useBoardBackground() {
  const pref = useSyncExternalStore(subscribe, readPref, () => DEFAULT_PREF);
  const update = (patch: Partial<BoardBackgroundPref>) =>
    writePref({ ...pref, ...patch });
  return [pref, update] as const;
}

// --- rendering -------------------------------------------------------------

/** The pattern layer drawn behind the nodes. */
export function BoardBackground({
  pref,
  canvasColor = BOARD_CANVAS_COLOR,
}: {
  pref: BoardBackgroundPref;
  canvasColor?: string;
}) {
  const color = SHADE_COLOR[pref.shade];
  if (pref.pattern === 'plain') {
    return <Background bgColor={canvasColor} color="transparent" />;
  }
  if (pref.pattern === 'grid') {
    return (
      <Background
        variant={BackgroundVariant.Lines}
        gap={24}
        lineWidth={1}
        color={color}
        bgColor={canvasColor}
      />
    );
  }
  if (pref.pattern === 'cross') {
    return (
      <Background
        variant={BackgroundVariant.Cross}
        gap={24}
        size={6}
        lineWidth={1}
        color={color}
        bgColor={canvasColor}
      />
    );
  }
  return (
    <Background
      variant={BackgroundVariant.Dots}
      gap={18}
      size={1.6}
      color={color}
      bgColor={canvasColor}
    />
  );
}

function Segmented<T extends string>({
  options,
  value,
  onChange,
  disabled,
}: {
  options: { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
  disabled?: boolean;
}) {
  return (
    <div className="grid grid-flow-col gap-1">
      {options.map((option) => (
        <Button
          key={option.id}
          variant="none"
          type="button"
          disabled={disabled}
          aria-pressed={value === option.id}
          onClick={() => onChange(option.id)}
          className={`rounded-md px-2 py-1 text-xs font-medium transition-colors disabled:opacity-40 ${
            value === option.id
              ? 'bg-accent text-accent-foreground'
              : 'bg-muted text-muted-foreground hover:text-foreground'
          }`}
        >
          {option.label}
        </Button>
      ))}
    </div>
  );
}

/** Small "Background" control in the canvas corner. */
export default function BoardBackgroundPicker({
  pref,
  onChange,
}: {
  pref: BoardBackgroundPref;
  onChange: (patch: Partial<BoardBackgroundPref>) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Panel position="top-right" className="!m-3">
      <div className="flex flex-col items-end gap-2">
        <Button
          variant="none"
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className="flex items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-foreground shadow-sm hover:border-accent"
        >
          <Grid3x3 className="size-3.5" />
          Background
        </Button>
        {open ? (
          <div className="w-64 space-y-3 rounded-xl border border-border bg-card p-3 shadow-lg">
            <div className="space-y-1.5">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                Pattern
              </p>
              <Segmented
                options={PATTERNS}
                value={pref.pattern}
                onChange={(pattern) => onChange({ pattern })}
              />
            </div>
            <div className="space-y-1.5">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                Shade
              </p>
              <Segmented
                options={SHADES}
                value={pref.shade}
                disabled={pref.pattern === 'plain'}
                onChange={(shade) => onChange({ shade })}
              />
            </div>
          </div>
        ) : null}
      </div>
    </Panel>
  );
}
