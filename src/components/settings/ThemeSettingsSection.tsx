'use client';
import Button from '@/components/ui/Button';

import { COLOR_THEME_OPTIONS } from '@/lib/settings/colorTheme';
import type { ColorThemeId } from '@/lib/settings/types';
import { useSettings } from '@/providers/SettingsProvider';

export default function ThemeSettingsSection() {
  const { settings, setColorTheme, isPermissionsSaving } = useSettings();

  return (
    <section id="settings-theme" className="scroll-mt-6">
      <div className="ui-card p-5 sm:p-6">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Theme</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Color palettes only — typography stays the same.
            {isPermissionsSaving ? ' Saving…' : ''}
          </p>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {COLOR_THEME_OPTIONS.map((option) => {
            const isActive = settings.colorTheme === option.id;

            return (
              <Button variant="none" debounce={false}
                key={option.id}
                type="button"
                onClick={() => setColorTheme(option.id as ColorThemeId)}
                aria-pressed={isActive}
                className={`rounded-2xl border p-4 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                  isActive
                    ? 'border-accent bg-background ring-2 ring-accent'
                    : 'border-border bg-muted/20 hover:bg-muted/40'
                }`}
              >
                <div className="flex gap-1.5">
                  {option.swatches.map((swatch) => (
                    <span
                      key={swatch}
                      className="size-7 rounded-full border border-border/60 shadow-sm"
                      style={{ backgroundColor: swatch }}
                      aria-hidden
                    />
                  ))}
                </div>
                <p
                  className={`mt-4 text-sm font-semibold ${
                    isActive ? 'text-accent' : 'text-foreground'
                  }`}
                >
                  {option.label}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {option.description}
                </p>
              </Button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
