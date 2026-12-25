'use client';

import { CircleCheck } from 'lucide-react';
import PhoneFullScreen from '@/components/phone/PhoneFullScreen';
import {
  BackHeader,
  CARD_TITLE_CLASS,
  SMALL_CLASS,
} from '@/components/phone/kit';
import Button from '@/components/ui/Button';
import {
  COLOR_THEME_OPTIONS,
  COLOR_THEME_VARS,
} from '@/lib/settings/colorTheme';
import type { ColorThemeId } from '@/lib/settings/types';
import { useSettings } from '@/providers/SettingsProvider';

const DESCRIPTIONS: Record<ColorThemeId, string> = {
  studio: 'Soft grey, charcoal and lime',
  'black-white': 'True black with a neon accent',
  shades: 'Warm oatmeal and camel',
};

/** Settings, Theme. Phones keep a theme of their own. */
export default function PhoneTheme() {
  const { settings, setColorTheme } = useSettings();
  return (
    <PhoneFullScreen
      header={
        <BackHeader
          href="/settings"
          backLabel="Back to settings"
          title="Theme"
        />
      }
    >
      <div role="group" aria-label="Theme" className="flex flex-col gap-5">
        {COLOR_THEME_OPTIONS.map(({ id, label }) => {
          const isActive = settings.colorTheme === id;
          return (
            <Button
              variant="none"
              debounce={false}
              key={id}
              aria-pressed={isActive}
              onClick={() => setColorTheme(id)}
              className={`rounded-[1.375rem] border-2 bg-card p-3.5 text-left ${
                isActive ? 'border-foreground' : 'border-transparent'
              }`}
            >
              <ThemePreview theme={id} />
              <span className="mt-3.5 flex items-center gap-3">
                <span className="min-w-0 flex-1">
                  <span className={`block ${CARD_TITLE_CLASS}`}>{label}</span>
                  <span
                    className={`block text-muted-foreground ${SMALL_CLASS}`}
                  >
                    {DESCRIPTIONS[id]}
                  </span>
                </span>
                {isActive ? (
                  <CircleCheck className="size-6 shrink-0" aria-hidden />
                ) : null}
              </span>
            </Button>
          );
        })}
      </div>
    </PhoneFullScreen>
  );
}

/** The theme's own colors, whichever theme is on now. */
function ThemePreview({ theme }: { theme: ColorThemeId }) {
  const colors = COLOR_THEME_VARS[theme];
  return (
    <span
      aria-hidden
      className="grid h-[104px] grid-cols-[1.2fr_1fr] grid-rows-2 gap-2.5 rounded-2xl p-3 ring-1 ring-inset ring-foreground/[0.06] *:rounded-xl"
      style={{ backgroundColor: colors['--background'] }}
    >
      <span
        className="row-span-2"
        style={{
          backgroundColor: colors[theme === 'studio' ? '--primary' : '--muted'],
        }}
      />
      <span style={{ backgroundColor: colors['--accent'] }} />
      <span
        style={{
          backgroundColor:
            colors[theme === 'black-white' ? '--primary' : '--card'],
        }}
      />
    </span>
  );
}
