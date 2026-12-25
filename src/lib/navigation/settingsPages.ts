/** Phone settings screens, each at /settings/<section>. */
export const PHONE_SETTINGS_SECTIONS = [
  'profile',
  'theme',
  'shortcuts',
  'images',
] as const;

export type PhoneSettingsSection = (typeof PHONE_SETTINGS_SECTIONS)[number];

export function getPhoneSettingsSection(
  pathname: string,
): PhoneSettingsSection | null {
  return (
    PHONE_SETTINGS_SECTIONS.find(
      (section) => pathname === `/settings/${section}`,
    ) ?? null
  );
}

let pageBeforeSettings = '/dashboard';

/** Settings opens from every tab, so its back button returns to that tab. */
export function rememberPageBeforeSettings(pathname: string) {
  if (pathname !== '/settings' && !pathname.startsWith('/settings/')) {
    pageBeforeSettings = pathname;
  }
}

export function getPageBeforeSettings() {
  return pageBeforeSettings;
}
