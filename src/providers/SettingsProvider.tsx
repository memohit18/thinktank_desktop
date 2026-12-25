'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useIsMobileNav } from '@/hooks/useIsMobileNav';
import { usePermissions } from '@/hooks/usePermissions';
import {
  PORTAL_MODULES,
  type PortalModule,
} from '@/lib/navigation/portalModules';
import {
  applyPermissionEntriesToSettings,
  buildSettingsPermissionEntries,
} from '@/lib/permissions/settingsPermissions';
import type { PermissionEntry } from '@/lib/permissions/types';
import {
  appearanceForColorTheme,
  applyColorTheme,
  persistColorTheme,
  persistPhoneColorTheme,
  readPhoneColorTheme,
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
  /** True while remote permissions are loading for the first time. */
  isPermissionsLoading: boolean;
  /** True while saving workspace/theme permissions. */
  isPermissionsSaving: boolean;
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

const PERSIST_DEBOUNCE_MS = 400;

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const { setTheme } = useTheme();
  const {
    entries: remoteEntries,
    isLoading: isPermissionsLoading,
    isSaving: isPermissionsSaving,
    isSuccess: isPermissionsSuccess,
    isError: isPermissionsError,
    savePermissions,
  } = usePermissions();

  const [settings, setSettings] = useState<PortalSettings>(() => ({
    ...DEFAULT_PORTAL_SETTINGS,
    colorTheme: readStoredColorTheme(DEFAULT_PORTAL_SETTINGS.colorTheme),
  }));
  const isPhone = useIsMobileNav();
  const [phoneTheme, setPhoneTheme] = useState(readPhoneColorTheme);
  const activeTheme = isPhone ? phoneTheme : settings.colorTheme;
  const [userProfile, setUserProfile] = useState<UserProfileDetail>(
    DEFAULT_USER_PROFILE,
  );
  const [activeSection, setActiveSection] =
    useState<SettingsSectionId>('profile');

  const readyToPersistRef = useRef(false);
  const skipNextPersistRef = useRef(true);
  const persistTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const existingEntriesRef = useRef<PermissionEntry[]>([]);

  // Hydrate workspace layout + theme from GET /api/permissions/me
  useEffect(() => {
    if (readyToPersistRef.current) return;
    if (!isPermissionsSuccess && !isPermissionsError) return;

    readyToPersistRef.current = true;
    skipNextPersistRef.current = true;

    if (remoteEntries.length) {
      existingEntriesRef.current = remoteEntries;
      setSettings((current) =>
        applyPermissionEntriesToSettings(current, remoteEntries),
      );
    }
  }, [isPermissionsSuccess, isPermissionsError, remoteEntries]);

  useEffect(() => {
    persistColorTheme(settings.colorTheme);
  }, [settings.colorTheme]);

  useEffect(() => {
    applyColorTheme(activeTheme);
    setTheme(appearanceForColorTheme(activeTheme));
  }, [activeTheme, setTheme]);

  // Persist workspace layout + theme via POST /api/permissions
  useEffect(() => {
    if (!readyToPersistRef.current) return;
    if (skipNextPersistRef.current) {
      skipNextPersistRef.current = false;
      return;
    }

    if (persistTimerRef.current) {
      clearTimeout(persistTimerRef.current);
    }

    persistTimerRef.current = setTimeout(() => {
      const payload = buildSettingsPermissionEntries(
        settings,
        existingEntriesRef.current,
      );
      void savePermissions(payload)
        .then((record) => {
          existingEntriesRef.current = record.permissions;
        })
        .catch(() => {
          // Keep local prefs; next change retries.
        });
    }, PERSIST_DEBOUNCE_MS);

    return () => {
      if (persistTimerRef.current) {
        clearTimeout(persistTimerRef.current);
      }
    };
  }, [
    settings.colorTheme,
    settings.workspace.sidebarMode,
    settings.workspace.contentAlignment,
    savePermissions,
  ]);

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

  const setColorTheme = useCallback(
    (colorTheme: ColorThemeId) => {
      if (isPhone) {
        setPhoneTheme(colorTheme);
        persistPhoneColorTheme(colorTheme);
        return;
      }
      setSettings((current) =>
        current.colorTheme === colorTheme
          ? current
          : { ...current, colorTheme },
      );
    },
    [isPhone],
  );

  const updateUserProfile = useCallback((patch: Partial<UserProfileDetail>) => {
    setUserProfile((current) => ({ ...current, ...patch }));
  }, []);

  const resetUserProfile = useCallback(() => {
    setUserProfile(DEFAULT_USER_PROFILE);
  }, []);

  const value = useMemo(
    () => ({
      settings: { ...settings, colorTheme: activeTheme },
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
      isPermissionsLoading,
      isPermissionsSaving,
    }),
    [
      settings,
      activeTheme,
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
      isPermissionsLoading,
      isPermissionsSaving,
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
