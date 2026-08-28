import { createBrowserRouter, RouterProvider } from "react-router-dom";

import { AppLayout } from "../layouts/app-layout";
import { DashboardPage } from "../pages/dashboard-page";
import { RequestPage } from "../pages/request-page";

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
    ],
  },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
