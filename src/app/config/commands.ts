import { Braces, Folder, Globe, History, Plus, Settings, Split } from "lucide-react";

import type { LucideIcon } from "lucide-react";

export type Command = {
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
};

export const commands: Command[] = [
  {
    id: "new-request",
    label: "New Request",
    href: "/request",
    icon: Plus,
  },
  {
    id: "environments",
    label: "Environments & Variables",
    href: "/environments",
    icon: Globe,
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
  {
    id: "settings",
    label: "Settings",
    href: "/settings",
    icon: Settings,
  },
];
