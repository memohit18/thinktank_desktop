'use client';

import { useMemo, useSyncExternalStore } from 'react';
import {
  getDefaultShortcutChoices,
  getShortcutChoices,
  HOME_SHORTCUTS,
  MAX_ON_HOME,
  saveShortcutChoices,
  subscribeToShortcutChoices,
} from '@/lib/navigation/homeShortcuts';
import { useSettings } from '@/providers/SettingsProvider';

/** Which quick access tiles Home shows on phones, and in what order. */
export function useHomeShortcuts() {
  const { visibleModules } = useSettings();
  const choices = useSyncExternalStore(
    subscribeToShortcutChoices,
    getShortcutChoices,
    getDefaultShortcutChoices,
  );

  const shortcuts = useMemo(
    () =>
      choices.flatMap(({ id, on }) => {
        const shortcut = HOME_SHORTCUTS.find((item) => item.id === id);
        return shortcut &&
          visibleModules.some((module) => module.id === shortcut.module)
          ? [{ ...shortcut, on }]
          : [];
      }),
    [choices, visibleModules],
  );

  return {
    shortcuts,
    onHome: shortcuts.filter(({ on }) => on).slice(0, MAX_ON_HOME),
    setOn: (id: string, on: boolean) =>
      saveShortcutChoices(
        getShortcutChoices().map((choice) =>
          choice.id === id ? { id, on } : choice,
        ),
      ),
    /** Moves a shortcut to where another one is now. */
    move: (id: string, targetId: string) => {
      const next = [...getShortcutChoices()];
      const from = next.findIndex((choice) => choice.id === id);
      const to = next.findIndex((choice) => choice.id === targetId);
      if (from < 0 || to < 0) return;
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      saveShortcutChoices(next);
    },
  };
}
