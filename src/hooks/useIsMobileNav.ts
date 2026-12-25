'use client';

import { useSyncExternalStore } from 'react';
import { isPhoneLayout, PHONE_LAYOUT_QUERY } from '@/lib/settings/colorTheme';

function subscribe(onChange: () => void) {
  const media = window.matchMedia(PHONE_LAYOUT_QUERY);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

/** True below Tailwind's `lg` breakpoint, where the desktop shell starts. */
export function useIsMobileNav() {
  return useSyncExternalStore(subscribe, isPhoneLayout, () => false);
}
