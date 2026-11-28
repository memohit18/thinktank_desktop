import { PORTAL_MODULES } from '@/lib/navigation/portalModules';
import type { PortalSettings, UserProfileDetail } from '@/lib/settings/types';

export const DEFAULT_USER_PROFILE: UserProfileDetail = {
  name: 'Mohit Kumar',
  email: 'mohit@securecore.tech',
  phone: '',
  role: 'admin',
  avatar: null,
};

export const DEFAULT_PORTAL_SETTINGS: PortalSettings = {
  colorTheme: 'studio',
  workspace: {
    sidebarMode: 'dynamic',
    contentAlignment: 'full',
  },
  modules: PORTAL_MODULES.map((module) => ({
    id: module.id,
    enabled: true,
    viewMode: 'desktop',
  })),
};
