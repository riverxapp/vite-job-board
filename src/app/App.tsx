import { useEffect } from "react";
import { RouterProvider } from "react-router-dom";
import { router } from "./routes";
import { env } from "../lib/env";
import { applyTheme, getThemePreference } from "../lib/theme";
import "../styles/globals.css";

export function App() {
  useEffect(() => {
    document.title = `${env.companyName} Careers`;
    applyTheme(getThemePreference(env.companyName, env.defaultTheme));
  }, []);
  return <RouterProvider router={router} />;
}
