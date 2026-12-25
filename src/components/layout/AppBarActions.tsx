'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { createPortal } from 'react-dom';

export const APP_BAR_ACTIONS_ID = 'app-bar-actions';

/**
 * Puts a page's own buttons next to the avatar in the phone header. Visited
 * pages stay mounted, so `path` says on which page the buttons show.
 */
export default function AppBarActions({
  path,
  children,
}: {
  path: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [target, setTarget] = useState<HTMLElement | null>(null);

  useEffect(() => {
    setTarget(document.getElementById(APP_BAR_ACTIONS_ID));
  }, [pathname]);

  return target && pathname === path ? createPortal(children, target) : null;
}
