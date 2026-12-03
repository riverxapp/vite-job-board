import { useEffect } from "react";
import { RouterProvider } from "react-router-dom";
import { router } from "./routes";
import { env } from "../lib/env";
import "../styles/globals.css";

export function App() {
  useEffect(() => { document.title = `${env.companyName} Careers`; }, []);
  return <RouterProvider router={router} />;
}
