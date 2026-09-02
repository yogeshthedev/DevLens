import { createBrowserRouter, Navigate, RouterProvider } from "react-router-dom";

import { AppLayout } from "../layouts/app-layout";
import { DashboardPage } from "../pages/dashboard-page";
import { CollectionsPage } from "../pages/collections-page";
import { HistoryPage } from "../pages/history-page";
import { EnvironmentsPage } from "../pages/environments-page";
import { JsonViewerPage } from "../pages/json-viewer-page";
import { DiffPage } from "../pages/diff-page";
import { SettingPage } from "../pages/setting-page";
import { RequestBuilderPage } from "../../features/request-builder/request-builder-page";
import { LoginPage } from "../../features/auth/pages/login-page";
import { RegisterPage } from "../../features/auth/pages/register-page";

const router = createBrowserRouter([
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/register",
    element: <RegisterPage />,
  },
  {
    path: "/",
    element: <AppLayout />,
    children: [
      {
        index: true,
        element: <DashboardPage />,
      },
      {
        path: "request",
        element: <RequestBuilderPage />,
      },
      {
        path: "requests",
        element: <Navigate to="/request" replace />,
      },
      {
        path: "collections",
        element: <CollectionsPage />,
      },
      {
        path: "history",
        element: <HistoryPage />,
      },
      {
        path: "environments",
        element: <EnvironmentsPage />,
      },
      {
        path: "json-viewer",
        element: <JsonViewerPage />,
      },
      {
        path: "diff",
        element: <DiffPage />,
      },
      {
        path: "settings",
        element: <SettingPage />,
      },
    ],
  },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
