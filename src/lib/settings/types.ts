import type { PortalModuleId } from '@/lib/navigation/portalModules';

export type { PortalModuleId };

export type ModuleViewMode = 'desktop' | 'mobile';

/** Color palette only — does not change fonts. */
export type ColorThemeId = 'studio' | 'black-white' | 'shades';

export type ModuleSettings = {
  id: PortalModuleId;
  enabled: boolean;
  viewMode: ModuleViewMode;
};

export type UserProfileDetail = {
  name: string;
  email: string;
  phone: string;
  role: string;
  avatar: string | null;
};

export type ContentAlignment = 'centered' | 'full';

export type SidebarMode = 'fixed' | 'dynamic';

export type WorkspaceLayoutSettings = {
  sidebarMode: SidebarMode;
  contentAlignment: ContentAlignment;
};

export type PortalSettings = {
  colorTheme: ColorThemeId;
  workspace: WorkspaceLayoutSettings;
  /** Runtime visibility / layout prefs keyed to PORTAL_MODULES. */
  modules: ModuleSettings[];
};

export type SettingsSectionId =
  | 'profile'
  | 'workspace'
  | 'images'
  | 'theme';
