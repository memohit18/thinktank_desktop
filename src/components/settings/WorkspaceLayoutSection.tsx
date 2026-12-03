'use client';
import Button from '@/components/ui/Button';

import { AlignCenter, Maximize2, Pin, MousePointerClick } from 'lucide-react';
import { useSettings } from '@/providers/SettingsProvider';
import type { SidebarMode } from '@/lib/settings/types';

export default function WorkspaceLayoutSection() {
  const {
    settings,
    setSidebarMode,
    setContentAlignment,
    isPermissionsSaving,
  } = useSettings();
  const { sidebarMode, contentAlignment } = settings.workspace;

  return (
    <section id="settings-workspace" className="scroll-mt-6">
      <div className="ui-card p-5 sm:p-6">
        <div>
          <h2 className="text-lg font-semibold text-foreground">
            Workspace layout
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Control how the shell frames your pages. Synced to your account.
            {isPermissionsSaving ? ' Saving…' : ''}
          </p>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <ControlGroup
            label="Sidebar behavior"
            description="Keep the rail expanded, or expand on hover and click."
          >
            <SegmentedControl
              options={[
                {
                  value: 'fixed',
                  label: 'Fixed',
                  icon: <Pin className="size-3.5" />,
                },
                {
                  value: 'dynamic',
                  label: 'Dynamic',
                  icon: <MousePointerClick className="size-3.5" />,
                },
              ]}
              value={sidebarMode}
              onChange={(value) => setSidebarMode(value as SidebarMode)}
            />
          </ControlGroup>

          <ControlGroup
            label="Content alignment"
            description="Keep pages centered or stretch them full width."
          >
            <SegmentedControl
              options={[
                {
                  value: 'centered',
                  label: 'Centered',
                  icon: <AlignCenter className="size-3.5" />,
                },
                {
                  value: 'full',
                  label: 'Full width',
                  icon: <Maximize2 className="size-3.5" />,
                },
              ]}
              value={contentAlignment}
              onChange={(value) =>
                setContentAlignment(value === 'full' ? 'full' : 'centered')
              }
            />
          </ControlGroup>
        </div>
      </div>
    </section>
  );
}

function ControlGroup({
  label,
  description,
  children,
}: {
  label: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-3">
      <div>
        <p className="text-sm font-semibold text-foreground">{label}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
      </div>
      {children}
    </div>
  );
}

function SegmentedControl({
  options,
  value,
  onChange,
}: {
  options: { value: string; label: string; icon: React.ReactNode }[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div
      role="group"
      className="inline-flex w-full rounded-full bg-muted/60 p-1 sm:w-auto"
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <Button variant="none" debounce={false}
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-colors sm:flex-none ${
              active
                ? 'bg-card text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {option.icon}
            {option.label}
          </Button>
        );
      })}
    </div>
  );
}
