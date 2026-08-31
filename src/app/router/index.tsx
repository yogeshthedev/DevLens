import { createBrowserRouter, RouterProvider } from "react-router-dom";

import { AppLayout } from "../layouts/app-layout";
import { DashboardPage } from "../pages/dashboard-page";
import { RequestPage } from "../pages/request-page";
import { CollectionsPage } from "../pages/collections-page";
import { HistoryPage } from "../pages/history-page";
import { EnvironmentsPage } from "../pages/environments-page";
import { JsonViewerPage } from "../pages/json-viewer-page";
import { DiffPage } from "../pages/diff-page";
import { SettingPage } from "../pages/setting-page";
import { RequestBuilderPage } from "../../features/request-builder/request-builder-page";

const router = createBrowserRouter([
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
        element: <RequestPage />,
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
      {
        path: "/requests",
        element: <RequestBuilderPage />,
      },
    ],
  },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
