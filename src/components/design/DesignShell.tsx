'use client';

import type { ReactNode } from 'react';
import { useSettings } from '@/providers/SettingsProvider';

type DesignShellProps = {
  children: ReactNode;
};

export default function DesignShell({ children }: DesignShellProps) {
  const { isModuleEnabled } = useSettings();

  if (!isModuleEnabled('design')) {
    return (
      <div className="flex flex-1 items-center justify-center p-8">
        <p className="text-sm text-muted-foreground">
          Design module is disabled. Enable it in Settings → Modules.
        </p>
      </div>
    );
  }

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
      {children}
    </div>
  );
}
