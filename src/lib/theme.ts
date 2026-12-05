export const THEME_IDS = ["indigo", "forest", "clay", "ocean"] as const;
export type ThemeId = typeof THEME_IDS[number];

function customerKey(companyName: string) {
  return companyName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

export function themePreferenceKey(companyName: string) {
  return `careers-theme:${customerKey(companyName)}`;
}

export function themePanelPreferenceKey(companyName: string) {
  return `careers-theme-panel:${customerKey(companyName)}`;
}

export function getThemePreference(companyName: string, defaultTheme: ThemeId): ThemeId {
  try {
    const saved = typeof window === "undefined" ? null : window.localStorage.getItem(themePreferenceKey(companyName));
    return THEME_IDS.includes(saved as ThemeId) ? saved as ThemeId : defaultTheme;
  } catch {
    return defaultTheme;
  }
}

export function setThemePreference(companyName: string, theme: ThemeId) {
  try { if (typeof window !== "undefined") window.localStorage.setItem(themePreferenceKey(companyName), theme); } catch { /* Keep the selected theme for this visit. */ }
}

export function applyTheme(theme: ThemeId) {
  if (typeof document !== "undefined") document.documentElement.dataset.theme = theme;
}
