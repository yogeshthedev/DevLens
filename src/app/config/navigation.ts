import type { LucideIcon } from "lucide-react";
import {
  Braces,
  Folder,
  Globe,
  History,
  LayoutDashboard,
  Send,
  Settings,
  Split,
} from "lucide-react";

export type NavigationItem = {
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
};

export type NavigationSection = {
  id: string;
  label: string;
  items: NavigationItem[];
};

export const navigationSections: NavigationSection[] = [
  {
    id: "workspace",
    label: "Workspace",
    items: [
      {
        id: "overview",
        label: "Overview",
        href: "/",
        icon: LayoutDashboard,
      },
      {
        id: "requests",
        label: "Requests",
        href: "/request",
        icon: Send,
      },
      {
        id: "collections",
        label: "Collections",
        href: "/collections",
        icon: Folder,
      },
      {
        id: "history",
        label: "History",
        href: "/history",
        icon: History,
      },
    ],
  },
  {
    id: "tools",
    label: "Tools",
    items: [
      {
        id: "environments",
        label: "Environments",
        href: "/environments",
        icon: Globe,
      },
      {
        id: "json-viewer",
        label: "JSON Viewer",
        href: "/json-viewer",
        icon: Braces,
      },
      {
        id: "diff",
        label: "Diff",
        href: "/diff",
        icon: Split,
      },
    ],
  },
  {
    id: "settings",
    label: "Settings",
    items: [
      {
        id: "settings-page",
        label: "Settings",
        href: "/settings",
        icon: Settings,
      },
    ],
  },
];
