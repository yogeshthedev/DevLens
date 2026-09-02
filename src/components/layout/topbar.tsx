import { useState } from "react";
import {
  Menu,
  Sun,
  Moon,
  Layers,
  Eye,
  Command,
} from "lucide-react";
import { useTheme } from "../../hooks/use-theme";
import { useEnvironmentsStore } from "../../features/environments/store/environments-store";
import { EnvironmentQuickLook } from "../../features/environments/components/environment-quick-look";

type TopbarProps = {
  onMenuClick: () => void;
};

export function Topbar({ onMenuClick }: TopbarProps) {
  const { theme, setTheme } = useTheme();
  const [isQuickLookOpen, setIsQuickLookOpen] = useState(false);

  const environments = useEnvironmentsStore((state) => state.environments);
  const activeEnvironmentId = useEnvironmentsStore(
    (state) => state.activeEnvironmentId,
  );
  const setActiveEnvironmentId = useEnvironmentsStore(
    (state) => state.setActiveEnvironmentId,
  );

  return (
    <>
      <header className="flex h-14 items-center justify-between border-b border-border bg-background px-4 sm:px-6">
        {/* Left Side: Mobile Menu & Workspace Title */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Open navigation"
            className="rounded-md p-2 text-muted-foreground hover:bg-muted hover:text-foreground lg:hidden cursor-pointer"
          >
            <Menu className="size-5" />
          </button>

          <div className="hidden sm:flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Workspace
            </span>
          </div>
        </div>

        {/* Right Side Controls */}
        <div className="flex items-center gap-2.5">
          {/* Environment Selector Dropdown */}
          <div className="flex items-center rounded-lg border border-border bg-background p-0.5 shadow-2xs">
            <div className="flex items-center pl-2 pr-1 text-muted-foreground">
              <Layers className="size-3.5 text-primary" />
            </div>

            <select
              value={activeEnvironmentId || "none"}
              onChange={(e) =>
                setActiveEnvironmentId(
                  e.target.value === "none" ? null : e.target.value,
                )
              }
              aria-label="Select active environment"
              className="bg-transparent py-1 pr-2 text-xs font-medium text-foreground outline-none cursor-pointer"
            >
              <option value="none" className="bg-background text-foreground">
                No Environment
              </option>
              {environments.map((env) => (
                <option
                  key={env.id}
                  value={env.id}
                  className="bg-background text-foreground font-medium"
                >
                  {env.name}
                </option>
              ))}
            </select>

            {/* Quick Look Eye Button */}
            <button
              type="button"
              onClick={() => setIsQuickLookOpen(true)}
              title="Quick Look Active Variables"
              aria-label="Quick Look Active Variables"
              className="flex items-center justify-center rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors border-l border-border cursor-pointer"
            >
              <Eye className="size-3.5" />
            </button>
          </div>

          {/* Quick command shortcut hint on desktop */}
          <div className="hidden md:flex items-center gap-1 rounded-md border border-border bg-muted/40 px-2 py-1 text-[11px] text-muted-foreground">
            <Command className="size-3" />
            <span>K</span>
          </div>

          {/* Theme Toggle Button */}
          <button
            type="button"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            title={`Switch to ${theme === "dark" ? "Light" : "Dark"} mode`}
            aria-label="Toggle theme"
            className="flex items-center justify-center rounded-lg border border-border p-2 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors shadow-2xs cursor-pointer"
          >
            {theme === "dark" ? (
              <Sun className="size-4 text-amber-400" />
            ) : (
              <Moon className="size-4 text-slate-700" />
            )}
          </button>
        </div>
      </header>

      {/* Quick Look Modal */}
      <EnvironmentQuickLook
        isOpen={isQuickLookOpen}
        onClose={() => setIsQuickLookOpen(false)}
      />
    </>
  );
}
