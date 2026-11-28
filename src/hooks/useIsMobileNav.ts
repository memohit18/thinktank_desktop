'use client';

import { useEffect, useState } from 'react';

/** Matches Tailwind `lg` breakpoint (1024px). Desktop shell starts here. */
const DESKTOP_MIN = 1024;

export function useIsMobileNav() {
  const [isMobileNav, setIsMobileNav] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(`(max-width: ${DESKTOP_MIN - 1}px)`);
    const sync = () => setIsMobileNav(media.matches);
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);

  return isMobileNav;
}
