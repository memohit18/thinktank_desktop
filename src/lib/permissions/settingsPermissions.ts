import type { PermissionEntry } from '@/lib/permissions/types';
import type {
  ColorThemeId,
  ContentAlignment,
  PortalSettings,
  SidebarMode,
  WorkspaceLayoutSettings,
} from '@/lib/settings/types';
import { DEFAULT_PORTAL_SETTINGS } from '@/lib/settings/defaults';

/** Stable permission entry names for workspace layout + color theme. */
export const SETTINGS_PERMISSION_NAMES = {
  colorTheme: 'colorTheme',
  sidebarMode: 'sidebarMode',
  contentAlignment: 'contentAlignment',
} as const;

export type SettingsPermissionName =
  (typeof SETTINGS_PERMISSION_NAMES)[keyof typeof SETTINGS_PERMISSION_NAMES];

const COLOR_THEMES = new Set<ColorThemeId>([
  'studio',
  'black-white',
  'shades',
]);
const SIDEBAR_MODES = new Set<SidebarMode>(['fixed', 'dynamic']);
const CONTENT_ALIGNMENTS = new Set<ContentAlignment>(['centered', 'full']);

function readString(
  entries: PermissionEntry[],
  name: string,
): string | undefined {
  const match = entries.find((entry) => entry.name === name);
  if (!match) return undefined;
  return typeof match.permission === 'string'
    ? match.permission
    : String(match.permission);
}

export function parseColorTheme(
  value: string | undefined,
  fallback: ColorThemeId,
): ColorThemeId {
  if (value && COLOR_THEMES.has(value as ColorThemeId)) {
    return value as ColorThemeId;
  }
  return fallback;
}

export function parseSidebarMode(
  value: string | undefined,
  fallback: SidebarMode,
): SidebarMode {
  if (value && SIDEBAR_MODES.has(value as SidebarMode)) {
    return value as SidebarMode;
  }
  return fallback;
}

export function parseContentAlignment(
  value: string | undefined,
  fallback: ContentAlignment,
): ContentAlignment {
  if (value && CONTENT_ALIGNMENTS.has(value as ContentAlignment)) {
    return value as ContentAlignment;
  }
  return fallback;
}

/** Apply stored permission entries onto portal settings (theme + workspace). */
export function applyPermissionEntriesToSettings(
  settings: PortalSettings,
  entries: PermissionEntry[],
): PortalSettings {
  const colorTheme = parseColorTheme(
    readString(entries, SETTINGS_PERMISSION_NAMES.colorTheme),
    settings.colorTheme,
  );
  const workspace: WorkspaceLayoutSettings = {
    sidebarMode: parseSidebarMode(
      readString(entries, SETTINGS_PERMISSION_NAMES.sidebarMode),
      settings.workspace.sidebarMode,
    ),
    contentAlignment: parseContentAlignment(
      readString(entries, SETTINGS_PERMISSION_NAMES.contentAlignment),
      settings.workspace.contentAlignment,
    ),
  };

  return {
    ...settings,
    colorTheme,
    workspace,
  };
}

/**
 * Build the permission payload for workspace layout + theme.
 * Preserves unrelated entries (e.g. module flags) when merging.
 */
export function buildSettingsPermissionEntries(
  settings: Pick<PortalSettings, 'colorTheme' | 'workspace'>,
  existing: PermissionEntry[] = [],
): PermissionEntry[] {
  const managed = new Set<string>(Object.values(SETTINGS_PERMISSION_NAMES));
  const preserved = existing.filter((entry) => !managed.has(entry.name));

  return [
    ...preserved,
    {
      name: SETTINGS_PERMISSION_NAMES.colorTheme,
      permission: settings.colorTheme,
    },
    {
      name: SETTINGS_PERMISSION_NAMES.sidebarMode,
      permission: settings.workspace.sidebarMode,
    },
    {
      name: SETTINGS_PERMISSION_NAMES.contentAlignment,
      permission: settings.workspace.contentAlignment,
    },
  ];
}

export function settingsFromPermissionEntries(
  entries: PermissionEntry[] | null | undefined,
): Pick<PortalSettings, 'colorTheme' | 'workspace'> {
  const applied = applyPermissionEntriesToSettings(
    DEFAULT_PORTAL_SETTINGS,
    entries ?? [],
  );
  return {
    colorTheme: applied.colorTheme,
    workspace: applied.workspace,
  };
}
