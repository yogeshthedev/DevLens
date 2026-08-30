import { Settings } from "lucide-react";

import { NavItem } from "../navigation/nav-item";
import { ThemeToggle } from "../theme/theme-toggle";
import { UserMenu } from "./user-menu";

export function SidebarFooter() {
  return (
    <div className="border-t border-border p-3">
      <div className="space-y-1">
        <NavItem
          label="Settings"
          href="/settings"
          icon={Settings}
        />

        <ThemeToggle />

        <div className="pt-2">
          <UserMenu
            name="Yogesh"
            role="Developer"
          />
        </div>
      </div>
    </div>
  );
}