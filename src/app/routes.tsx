import { createBrowserRouter, type RouteObject } from "react-router-dom";
import { HomePage } from "../pages/home";
import { JobDetailPage } from "../pages/JobDetailPage";
import { CompanyLoginPage } from "../pages/CompanyLoginPage";
import { CompanyDashboardPage } from "../pages/CompanyDashboardPage";
import { NotFoundPage } from "../pages/NotFoundPage";

const routes: RouteObject[] = [
  { path: "/", element: <HomePage /> },
  { path: "/jobs/:slug", element: <JobDetailPage /> },
  { path: "/company/login", element: <CompanyLoginPage /> },
  { path: "/company/dashboard", element: <CompanyDashboardPage /> },
  { path: "/company/dashboard/applications", element: <CompanyDashboardPage /> },
  { path: "*", element: <NotFoundPage /> },
];

// The RiverX editor preview serves the app under /preview/<session>/__frame/;
// without this basename every route would match the 404 page there.
const previewBasename = window.location.pathname.match(/^\/preview\/[^/]+\/__frame/)?.[0];

export const router = createBrowserRouter(routes, { basename: previewBasename });
