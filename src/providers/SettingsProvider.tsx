'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  PORTAL_MODULES,
  type PortalModule,
} from '@/lib/navigation/portalModules';
import {
  appearanceForColorTheme,
  applyColorTheme,
  persistColorTheme,
  readStoredColorTheme,
} from '@/lib/settings/colorTheme';
import { DEFAULT_PORTAL_SETTINGS, DEFAULT_USER_PROFILE } from '@/lib/settings/defaults';
import type {
  ColorThemeId,
  ContentAlignment,
  ModuleViewMode,
  PortalModuleId,
  PortalSettings,
  SettingsSectionId,
  SidebarMode,
  UserProfileDetail,
} from '@/lib/settings/types';
import { useTheme } from '@/providers/ThemeProvider';

type SettingsContextValue = {
  settings: PortalSettings;
  userProfile: UserProfileDetail;
  activeSection: SettingsSectionId;
  setActiveSection: (section: SettingsSectionId) => void;
  /** Enabled modules from the shared portal catalog (sidebar source). */
  visibleModules: PortalModule[];
  isModuleEnabled: (moduleId: PortalModuleId) => boolean;
  getModuleViewMode: (moduleId: PortalModuleId) => ModuleViewMode;
  setModuleEnabled: (moduleId: PortalModuleId, enabled: boolean) => void;
  setModuleViewMode: (moduleId: PortalModuleId, viewMode: ModuleViewMode) => void;
  setSidebarMode: (mode: SidebarMode) => void;
  setContentAlignment: (alignment: ContentAlignment) => void;
  setColorTheme: (colorTheme: ColorThemeId) => void;
  updateUserProfile: (patch: Partial<UserProfileDetail>) => void;
  resetUserProfile: () => void;
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const { setTheme } = useTheme();
  const [settings, setSettings] = useState<PortalSettings>(() => ({
    ...DEFAULT_PORTAL_SETTINGS,
    colorTheme: readStoredColorTheme(DEFAULT_PORTAL_SETTINGS.colorTheme),
  }));
  const [userProfile, setUserProfile] = useState<UserProfileDetail>(
    DEFAULT_USER_PROFILE,
  );
  const [activeSection, setActiveSection] =
    useState<SettingsSectionId>('profile');

  useEffect(() => {
    applyColorTheme(settings.colorTheme);
    persistColorTheme(settings.colorTheme);
    setTheme(appearanceForColorTheme(settings.colorTheme));
  }, [settings.colorTheme, setTheme]);

  const visibleModules = useMemo(
    () =>
      PORTAL_MODULES.filter((module) => {
        const runtime = settings.modules.find((entry) => entry.id === module.id);
        return runtime?.enabled ?? true;
      }),
    [settings.modules],
  );

  const isModuleEnabled = useCallback(
    (moduleId: PortalModuleId) =>
      settings.modules.find((module) => module.id === moduleId)?.enabled ??
      false,
    [settings.modules],
  );

  const getModuleViewMode = useCallback(
    (moduleId: PortalModuleId): ModuleViewMode =>
      settings.modules.find((module) => module.id === moduleId)?.viewMode ??
      'desktop',
    [settings.modules],
  );

  const setModuleEnabled = useCallback(
    (moduleId: PortalModuleId, enabled: boolean) => {
      setSettings((current) => ({
        ...current,
        modules: current.modules.map((module) =>
          module.id === moduleId ? { ...module, enabled } : module,
        ),
      }));
    },
    [],
  );

  const setModuleViewMode = useCallback(
    (moduleId: PortalModuleId, viewMode: ModuleViewMode) => {
      setSettings((current) => ({
        ...current,
        modules: current.modules.map((module) =>
          module.id === moduleId ? { ...module, viewMode } : module,
        ),
      }));
    },
    [],
  );

  const setSidebarMode = useCallback((mode: SidebarMode) => {
    setSettings((current) =>
      current.workspace.sidebarMode === mode
        ? current
        : {
            ...current,
            workspace: { ...current.workspace, sidebarMode: mode },
          },
    );
  }, []);

  const setContentAlignment = useCallback((alignment: ContentAlignment) => {
    setSettings((current) =>
      current.workspace.contentAlignment === alignment
        ? current
        : {
            ...current,
            workspace: { ...current.workspace, contentAlignment: alignment },
          },
    );
  }, []);

  const setColorTheme = useCallback((colorTheme: ColorThemeId) => {
    setSettings((current) =>
      current.colorTheme === colorTheme
        ? current
        : { ...current, colorTheme },
    );
  }, []);

  const updateUserProfile = useCallback((patch: Partial<UserProfileDetail>) => {
    setUserProfile((current) => ({ ...current, ...patch }));
  }, []);

  const resetUserProfile = useCallback(() => {
    setUserProfile(DEFAULT_USER_PROFILE);
  }, []);

  const value = useMemo(
    () => ({
      settings,
      userProfile,
      activeSection,
      setActiveSection,
      visibleModules,
      isModuleEnabled,
      getModuleViewMode,
      setModuleEnabled,
      setModuleViewMode,
      setSidebarMode,
      setContentAlignment,
      setColorTheme,
      updateUserProfile,
      resetUserProfile,
    }),
    [
      settings,
      userProfile,
      activeSection,
      visibleModules,
      isModuleEnabled,
      getModuleViewMode,
      setModuleEnabled,
      setModuleViewMode,
      setSidebarMode,
      setContentAlignment,
      setColorTheme,
      updateUserProfile,
      resetUserProfile,
    ],
  );

  return (
    <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);

  if (!context) {
    throw new Error('useSettings must be used within SettingsProvider');
  }

  return context;
}

export default SettingsProvider;
