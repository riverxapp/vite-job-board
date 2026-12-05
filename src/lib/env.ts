const DEFAULT_APP_NAME = "RiverX App";
// Not "/api": the RiverX workspace preview reserves /api/ for its own routes.
const DEFAULT_API_BASE_URL = "";
const THEMES = ["indigo", "forest", "clay", "ocean"] as const;
const requestedTheme = import.meta.env.VITE_DEFAULT_THEME;

export const env = {
  appName: import.meta.env.VITE_APP_NAME || DEFAULT_APP_NAME,
  companyName: import.meta.env.VITE_COMPANY_NAME || "Commonplace",
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL,
  defaultTheme: THEMES.includes(requestedTheme) ? requestedTheme : "indigo",
};
