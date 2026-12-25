import {
  Bot,
  Box,
  ChartLine,
  Code2,
  Droplets,
  Dumbbell,
  FileText,
  type LucideIcon,
  Mail,
  Search,
  Sparkles,
  Utensils,
} from 'lucide-react';
import { OPEN_COACH_HREF } from '@/lib/fitness/coachLink';
import type { PortalModuleId } from '@/lib/navigation/portalModules';

export type HomeShortcut = {
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
  /** Tiles share their area's colour and hide when the area is off. */
  module: PortalModuleId;
  tone: 'accent' | 'sky' | 'lavender' | 'peach' | 'soft';
};

export const HOME_SHORTCUTS: readonly HomeShortcut[] = [
  { id: 'meals', label: 'Log a meal', href: '/fitness/meals', icon: Utensils, module: 'fitforge', tone: 'accent' },
  { id: 'workout', label: 'Workout', href: '/fitness/workout', icon: Dumbbell, module: 'fitforge', tone: 'accent' },
  { id: 'water', label: 'Add water', href: '/fitness/meals', icon: Droplets, module: 'fitforge', tone: 'accent' },
  { id: 'jobs', label: 'Job matches', href: '/career/jobs', icon: Search, module: 'career', tone: 'sky' },
  { id: 'outreach', label: 'Outreach', href: '/career/outreach', icon: Mail, module: 'career', tone: 'sky' },
  { id: 'resume', label: 'Resume', href: '/career/resume', icon: FileText, module: 'career', tone: 'sky' },
  { id: 'code', label: 'Solve one', href: '/code', icon: Code2, module: 'coding-challenges', tone: 'lavender' },
  { id: 'design', label: 'New design', href: '/design', icon: Box, module: 'design', tone: 'peach' },
  { id: 'coach', label: 'Ask AI', href: OPEN_COACH_HREF, icon: Sparkles, module: 'fitforge', tone: 'soft' },
  { id: 'progress', label: 'Progress', href: '/fitness/progress', icon: ChartLine, module: 'fitforge', tone: 'accent' },
  { id: 'agents', label: 'Agents', href: '/career/agents', icon: Bot, module: 'career', tone: 'sky' },
];

/** Home has room for three rows of three. */
export const MAX_ON_HOME = 9;

export type ShortcutChoice = { id: string; on: boolean };

const STORAGE_KEY = 'veyron.home-shortcuts';

const DEFAULT_CHOICES: ShortcutChoice[] = HOME_SHORTCUTS.map(
  ({ id }, index) => ({ id, on: index < MAX_ON_HOME }),
);

function isChoice(value: unknown): value is ShortcutChoice {
  if (!value || typeof value !== 'object') return false;
  const { id, on } = value as Partial<ShortcutChoice>;
  return (
    typeof on === 'boolean' &&
    HOME_SHORTCUTS.some((shortcut) => shortcut.id === id)
  );
}

function parseChoices(raw: string | null): ShortcutChoice[] {
  if (!raw) return DEFAULT_CHOICES;
  try {
    const saved: unknown = JSON.parse(raw);
    if (!Array.isArray(saved)) return DEFAULT_CHOICES;
    const known = saved
      .filter(isChoice)
      .filter(
        (choice, index, all) =>
          all.findIndex(({ id }) => id === choice.id) === index,
      );
    // Shortcuts added to the app later start switched off, at the end.
    const added = HOME_SHORTCUTS.filter(
      ({ id }) => !known.some((choice) => choice.id === id),
    ).map(({ id }) => ({ id, on: false }));
    return [...known, ...added];
  } catch {
    return DEFAULT_CHOICES;
  }
}

let choices: ShortcutChoice[] | null = null;
const listeners = new Set<() => void>();

export function getShortcutChoices() {
  if (!choices) {
    let raw: string | null = null;
    try {
      raw = window.localStorage.getItem(STORAGE_KEY);
    } catch {
      // Private mode: start from the defaults.
    }
    choices = parseChoices(raw);
  }
  return choices;
}

export const getDefaultShortcutChoices = () => DEFAULT_CHOICES;

/** Kept on this device, like the phone theme. */
export function saveShortcutChoices(next: ShortcutChoice[]) {
  choices = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Still applies until the app is closed.
  }
  listeners.forEach((listener) => listener());
}

export function subscribeToShortcutChoices(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
