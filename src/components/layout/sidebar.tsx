import { NavLink } from "react-router-dom";

import { navigationSections } from "../../app/config/navigation";
import { NavSection } from "../navigation/nav-section";
import { SidebarFooter } from "./sidebar-footer";

type SidebarProps = {
  isOpen: boolean;
  onClose: () => void;
};

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  return (
    <>
      {isOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      <aside
        className={[
          "fixed inset-y-0 left-0 z-50 flex w-60 flex-col border-r border-border bg-background",
          "transition-transform duration-200",
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        ].join(" ")}
      >
        <div className="flex h-14 items-center justify-between border-b border-border px-4">
          <NavLink
            to="/"
            onClick={onClose}
            className="flex items-center gap-2 font-bold tracking-tight text-foreground hover:opacity-90 transition-opacity"
          >
            <div className="flex size-7 items-center justify-center rounded-lg bg-foreground text-background font-mono text-xs font-bold">
              DL
            </div>
            <span className="text-base tracking-tight">DevLens</span>
            <span className="rounded bg-muted px-1.5 py-0.2 text-[10px] font-mono text-muted-foreground border border-border">
              v1.0
            </span>
          </NavLink>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="rounded-md p-2 text-muted-foreground hover:bg-muted hover:text-foreground lg:hidden"
          >
            ✕
          </button>
        </div>

        <nav className="flex-1 space-y-6 overflow-y-auto p-3">
          {navigationSections.map((section) => (
            <NavSection
              key={section.id}
              section={section}
              onNavigate={onClose}
            />
          ))}
        </nav>

        <SidebarFooter />
      </aside>
    </>
  );
}
