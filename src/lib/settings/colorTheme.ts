import type { ColorThemeId } from '@/lib/settings/types';

export const COLOR_THEME_STORAGE_KEY = 'veyron.color-theme';
const LEGACY_COLOR_THEME_STORAGE_KEY = 'thinktank.color-theme';
export const NEXT_THEME_STORAGE_KEY = 'theme';

/**
 * Phones and tablets keep their own theme, on this device only. It starts as
 * Studio, the theme of the mobile design, whatever the desktop uses.
 * THEME_BOOT in app/layout.tsx repeats this key and query.
 */
const PHONE_COLOR_THEME_STORAGE_KEY = 'veyron.phone-color-theme';
export const PHONE_LAYOUT_QUERY = '(max-width: 1023px)';

export const COLOR_THEME_OPTIONS: {
  id: ColorThemeId;
  label: string;
  mood: string;
  description: string;
  swatches: string[];
}[] = [
  {
    id: 'studio',
    label: 'Studio',
    mood: 'Soft',
    description:
      'Soft grey canvas, floating charcoal sidebar, lime accent — modern learning dashboard.',
    swatches: ['#F5F6F8', '#1A1C22', '#D4E971', '#FFFFFF'],
  },
  {
    id: 'black-white',
    label: 'Black & White',
    mood: 'Neon',
    description:
      'Pure black surfaces, white type, neon accent — high-contrast desktop.',
    swatches: ['#000000', '#0a0a0a', '#00ff88', '#ffffff'],
  },
  {
    id: 'shades',
    label: 'Shades',
    mood: 'Warm',
    description:
      'Warm portfolio layers — oatmeal canvas, beige sidebar, cream cards, camel accent.',
    swatches: ['#f3eee6', '#ebe4d8', '#faf7f2', '#c18f5c'],
  },
];

export function colorThemeDisplayName(theme: ColorThemeId): string {
  const option = COLOR_THEME_OPTIONS.find((entry) => entry.id === theme);
  if (!option) return theme;
  return `${option.label} — ${option.mood}`;
}

const THEME_CLASS: Record<ColorThemeId, string> = {
  studio: 'theme-studio',
  'black-white': 'theme-black-white',
  shades: 'theme-shades',
};

/** Full CSS variable maps so components pick distinct shades per theme. */
export const COLOR_THEME_VARS: Record<
  ColorThemeId,
  Record<string, string>
> = {
  studio: {
    '--background': '#f5f6f8',
    '--foreground': '#1a1c22',
    '--card': '#ffffff',
    '--card-foreground': '#1a1c22',
    '--border': '#e8eaed',
    '--input': '#e0e3e8',
    '--primary': '#1a1c22',
    '--primary-foreground': '#ffffff',
    '--muted': '#eef0f3',
    '--muted-foreground': '#6b7280',
    '--accent': '#d4e971',
    '--accent-foreground': '#1a1c22',
    '--neon': '#d4e971',
    '--neon-glow': 'rgba(212, 233, 113, 0.4)',
    '--auth-bg': '#f5f6f8',
    '--auth-panel': '#1a1c22',
    '--auth-panel-foreground': '#ffffff',
    '--auth-panel-muted': '#9ca3af',
    '--auth-card': '#ffffff',
    '--auth-input-bg': '#ffffff',
    '--auth-label': '#1a1c22',
    '--auth-card-ring': 'rgba(26, 28, 34, 0.08)',
    '--sidebar-bg': '#1a1c22',
    '--sidebar-border': '#2a2d35',
    '--sidebar-text': '#9ca3af',
    '--sidebar-text-hover': '#ffffff',
    '--sidebar-hover-bg': '#2a2d35',
    '--sidebar-hover-fg': '#ffffff',
    '--sidebar-active-bg': '#d4e971',
    '--sidebar-active-border': '#d4e971',
    '--sidebar-active-fg': '#1a1c22',
    '--sidebar-brand': '#ffffff',
    '--sidebar-logo-bg': '#2a2d35',
    '--sidebar-muted': '#6b7280',
    '--header-bg': '#f5f6f8',
    '--panel-bg': '#ffffff',
    '--panel-elevated': '#ffffff',
    '--inverse': '#1a1c22',
    '--inverse-foreground': '#ffffff',
    '--pastel-peach': '#f3d6c9',
    '--pastel-lavender': '#d9d4f0',
    '--pastel-sky': '#c9d9f0',
    '--radius-card': '1.75rem',
    '--radius-shell': '2rem',
    '--shadow-card': '0 10px 30px rgba(26, 28, 34, 0.06)',
    '--difficulty-easy-bg': '#eef6d4',
    '--difficulty-easy-text': '#4a5c14',
    '--difficulty-medium-bg': '#e4e8f0',
    '--difficulty-medium-text': '#3b4f76',
    '--difficulty-hard-bg': '#f0e2e0',
    '--difficulty-hard-text': '#8a3a3a',
  },
  'black-white': {
    '--background': '#000000',
    '--foreground': '#f5f5f5',
    '--card': '#0a0a0a',
    '--card-foreground': '#ffffff',
    '--border': '#262626',
    '--input': '#404040',
    '--primary': '#ffffff',
    '--primary-foreground': '#000000',
    '--muted': '#141414',
    '--muted-foreground': '#a3a3a3',
    '--accent': '#00ff88',
    '--accent-foreground': '#000000',
    '--neon': '#00ff88',
    '--neon-glow': 'rgba(0, 255, 136, 0.45)',
    '--auth-bg': '#000000',
    '--auth-panel': '#050505',
    '--auth-panel-foreground': '#ffffff',
    '--auth-panel-muted': '#a3a3a3',
    '--auth-card': '#0a0a0a',
    '--auth-input-bg': '#111111',
    '--auth-label': '#fafafa',
    '--auth-card-ring': 'rgba(0, 255, 136, 0.22)',
    '--sidebar-bg': '#050505',
    '--sidebar-border': '#1f1f1f',
    '--sidebar-text': '#a3a3a3',
    '--sidebar-text-hover': '#ffffff',
    '--sidebar-hover-bg': '#1a1a1a',
    '--sidebar-hover-fg': '#ffffff',
    '--sidebar-active-bg': '#0f1f17',
    '--sidebar-active-border': '#00ff88',
    '--sidebar-active-fg': '#00ff88',
    '--sidebar-brand': '#00ff88',
    '--sidebar-logo-bg': '#111111',
    '--sidebar-muted': '#737373',
    '--header-bg': '#050505',
    '--panel-bg': '#0f0f0f',
    '--panel-elevated': '#171717',
    '--inverse': '#141414',
    '--inverse-foreground': '#ffffff',
    '--pastel-peach': '#3a2a24',
    '--pastel-lavender': '#2a2740',
    '--pastel-sky': '#243040',
    '--radius-card': '1rem',
    '--radius-shell': '0px',
    '--shadow-card': '0 0 0 1px #262626',
    '--difficulty-easy-bg': '#0f1f17',
    '--difficulty-easy-text': '#00ff88',
    '--difficulty-medium-bg': '#0f172a',
    '--difficulty-medium-text': '#60a5fa',
    '--difficulty-hard-bg': '#2a0f14',
    '--difficulty-hard-text': '#fb7185',
  },
  shades: {
    '--background': '#f3eee6',
    '--foreground': '#2c2622',
    '--card': '#faf7f2',
    '--card-foreground': '#2c2622',
    '--border': '#e0d6c8',
    '--input': '#d4c9b8',
    '--primary': '#3b342f',
    '--primary-foreground': '#faf7f2',
    '--muted': '#ebe4d8',
    '--muted-foreground': '#6b6158',
    '--accent': '#c18f5c',
    '--accent-foreground': '#1a1612',
    '--neon': '#c18f5c',
    '--neon-glow': 'rgba(193, 143, 92, 0.28)',
    '--auth-bg': '#f3eee6',
    '--auth-panel': '#3b342f',
    '--auth-panel-foreground': '#f3eee6',
    '--auth-panel-muted': '#d4c9b8',
    '--auth-card': '#faf7f2',
    '--auth-input-bg': '#fffdf9',
    '--auth-label': '#2c2622',
    '--auth-card-ring': 'rgba(59, 52, 47, 0.12)',
    '--sidebar-bg': '#ebe4d8',
    '--sidebar-border': '#d9cfbf',
    '--sidebar-text': '#6b6158',
    '--sidebar-text-hover': '#2c2622',
    '--sidebar-hover-bg': '#e2d5c4',
    '--sidebar-hover-fg': '#2c2622',
    '--sidebar-active-bg': '#e2d5c4',
    '--sidebar-active-border': '#c18f5c',
    '--sidebar-active-fg': '#3b342f',
    '--sidebar-brand': '#3b342f',
    '--sidebar-logo-bg': '#3b342f',
    '--sidebar-muted': '#9a8f84',
    '--header-bg': '#efe8dc',
    '--panel-bg': '#f0e9df',
    '--panel-elevated': '#fffdf9',
    '--inverse': '#3b342f',
    '--inverse-foreground': '#f3eee6',
    '--pastel-peach': '#edd5c4',
    '--pastel-lavender': '#ddd6e8',
    '--pastel-sky': '#d4dde8',
    '--radius-card': '1.25rem',
    '--radius-shell': '1.25rem',
    '--shadow-card': '0 8px 24px rgba(44, 38, 34, 0.06)',
    '--difficulty-easy-bg': '#e4efe0',
    '--difficulty-easy-text': '#3d5c38',
    '--difficulty-medium-bg': '#e4e8f0',
    '--difficulty-medium-text': '#3b4f76',
    '--difficulty-hard-bg': '#f0e2e0',
    '--difficulty-hard-text': '#8a3a3a',
  },
};

export function isColorThemeId(value: unknown): value is ColorThemeId {
  return value === 'black-white' || value === 'shades' || value === 'studio';
}

export function appearanceForColorTheme(
  theme: ColorThemeId,
): 'dark' | 'light' {
  return theme === 'black-white' ? 'dark' : 'light';
}

export function themeClassName(theme: ColorThemeId): string {
  return THEME_CLASS[theme];
}

export function applyColorTheme(theme: ColorThemeId) {
  if (typeof document === 'undefined') return;

  const root = document.documentElement;
  const appearance = appearanceForColorTheme(theme);
  const vars = COLOR_THEME_VARS[theme];

  root.dataset.colorTheme = theme;
  root.classList.remove(
    'theme-black-white',
    'theme-shades',
    'theme-studio',
    'light',
    'dark',
  );
  root.classList.add(themeClassName(theme), appearance);

  for (const [key, value] of Object.entries(vars)) {
    root.style.setProperty(key, value);
  }

  // Keep the phone status bar in step with the theme.
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', vars['--background']);

  try {
    window.localStorage.setItem(NEXT_THEME_STORAGE_KEY, appearance);
  } catch {
    // ignore
  }
}

export function readStoredColorTheme(
  fallback: ColorThemeId = 'studio',
): ColorThemeId {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw =
      window.localStorage.getItem(COLOR_THEME_STORAGE_KEY) ??
      window.localStorage.getItem(LEGACY_COLOR_THEME_STORAGE_KEY);
    return isColorThemeId(raw) ? raw : fallback;
  } catch {
    return fallback;
  }
}

export function isPhoneLayout() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia(PHONE_LAYOUT_QUERY).matches
  );
}

export function readPhoneColorTheme(): ColorThemeId {
  if (typeof window === 'undefined') return 'studio';
  try {
    const raw = window.localStorage.getItem(PHONE_COLOR_THEME_STORAGE_KEY);
    return isColorThemeId(raw) ? raw : 'studio';
  } catch {
    return 'studio';
  }
}

export function persistPhoneColorTheme(theme: ColorThemeId) {
  try {
    window.localStorage.setItem(PHONE_COLOR_THEME_STORAGE_KEY, theme);
  } catch {
    // ignore quota / private mode
  }
}

export function persistColorTheme(theme: ColorThemeId) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(COLOR_THEME_STORAGE_KEY, theme);
    window.localStorage.removeItem(LEGACY_COLOR_THEME_STORAGE_KEY);
  } catch {
    // ignore quota / private mode
  }
}
