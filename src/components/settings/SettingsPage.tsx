'use client';
import Button from '@/components/ui/Button';

import { useEffect, useRef } from 'react';
import {
  ImageIcon,
  LayoutTemplate,
  LogOut,
  Palette,
  UserRound,
} from 'lucide-react';
import ProfileImagesSection from '@/components/settings/ProfileImagesSection';
import ProfileSettingsSection from '@/components/settings/ProfileSettingsSection';
import ThemeSettingsSection from '@/components/settings/ThemeSettingsSection';
import WorkspaceLayoutSection from '@/components/settings/WorkspaceLayoutSection';
import { useSignOut } from '@/hooks/useSignOut';
import { colorThemeDisplayName } from '@/lib/settings/colorTheme';
import type { SettingsSectionId } from '@/lib/settings/types';
import { useSettings } from '@/providers/SettingsProvider';

const SECTION_NAV: {
  id: SettingsSectionId;
  label: string;
  icon: typeof UserRound;
}[] = [
  { id: 'profile', label: 'Your profile', icon: UserRound },
  { id: 'workspace', label: 'Workspace layout', icon: LayoutTemplate },
  { id: 'images', label: 'Profile images', icon: ImageIcon },
  { id: 'theme', label: 'Theme', icon: Palette },
];

export default function SettingsPage() {
  const { settings, activeSection, setActiveSection } = useSettings();
  const scrollingRef = useRef(false);
  const signOut = useSignOut();

  useEffect(() => {
    const observers: IntersectionObserver[] = [];

    for (const section of SECTION_NAV) {
      const element = document.getElementById(`settings-${section.id}`);
      if (!element) continue;

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry?.isIntersecting && !scrollingRef.current) {
            setActiveSection(section.id);
          }
        },
        { rootMargin: '-30% 0px -55% 0px', threshold: 0 },
      );

      observer.observe(element);
      observers.push(observer);
    }

    return () => {
      for (const observer of observers) observer.disconnect();
    };
  }, [setActiveSection]);

  function scrollToSection(id: SettingsSectionId) {
    const element = document.getElementById(`settings-${id}`);
    if (!element) return;

    setActiveSection(id);
    scrollingRef.current = true;
    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => {
      scrollingRef.current = false;
    }, 500);
  }

  return (
    <main className="flex-1 overflow-y-auto p-4 sm:p-6">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 sm:gap-8">
        <div className="flex flex-wrap items-start justify-between gap-3 sm:gap-4">
          <div className="min-w-0">
            <p className="text-sm font-semibold uppercase tracking-wide text-accent">
              Settings
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Profile configuration
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
              Manage your account, images, workspace controls, and color theme.
            </p>
          </div>

          <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-2 text-xs font-medium text-amber-800 dark:text-amber-300">
            <span
              className="inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-amber-500/20 text-[10px] font-bold"
              aria-hidden
            >
              i
            </span>
            <span className="truncate">Preview mode: session changes only</span>
          </div>
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:items-start">
          <aside className="lg:sticky lg:top-6">
            <div className="ui-card flex flex-col gap-4 p-3">
              <nav
                className="flex gap-1 overflow-x-auto pb-1 lg:flex-col lg:space-y-1 lg:overflow-visible lg:pb-0"
                aria-label="Settings sections"
              >
                {SECTION_NAV.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeSection === item.id;

                  return (
                    <Button variant="none" debounce={false}
                      key={item.id}
                      type="button"
                      onClick={() => scrollToSection(item.id)}
                      className={`inline-flex shrink-0 items-center gap-2 rounded-full px-3 py-2.5 text-left text-sm font-medium transition-colors lg:w-full ${
                        isActive
                          ? 'bg-background text-foreground shadow-sm'
                          : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
                      }`}
                    >
                      <Icon className="size-4 shrink-0" />
                      {item.label}
                    </Button>
                  );
                })}
              </nav>

              <div className="hidden rounded-2xl border border-border bg-muted/30 px-3.5 py-3 lg:block">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                  Active theme
                </p>
                <p className="mt-1 text-sm font-semibold text-foreground">
                  {colorThemeDisplayName(settings.colorTheme)}
                </p>
              </div>
            </div>
          </aside>

          <div className="flex min-w-0 flex-col gap-6">
            <ProfileSettingsSection />
            <WorkspaceLayoutSection />
            <ProfileImagesSection />
            <ThemeSettingsSection />

            {/* Desktop signs out from the sidebar. */}
            <Button
              variant="danger"
              size="lg"
              onClick={signOut}
              className="min-h-12 w-full lg:hidden"
            >
              <LogOut className="size-4" aria-hidden />
              Sign out
            </Button>
          </div>
        </div>
      </div>
    </main>
  );
}
