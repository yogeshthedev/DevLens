import type { LucideIcon } from "lucide-react";
import { NavLink } from "react-router-dom";

type NavItemProps = {
  label: string;
  href: string;
  icon: LucideIcon;
  onNavigate?: () => void; // Optional callback function to be called when the navigation item is clicked
};

export function NavItem({ label, href, icon: Icon, onNavigate }: NavItemProps) {
  return (
    <NavLink
      to={href}
      onClick={onNavigate}
      className={({ isActive }) =>
        [
          "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
          isActive
            ? "bg-muted text-foreground"
            : "text-muted-foreground hover:bg-muted hover:text-foreground",
        ].join(" ")
      }
    >
      <Icon className="size-4 shrink-0" />

      <span className="truncate">{label}</span>
    </NavLink>
  );
}
