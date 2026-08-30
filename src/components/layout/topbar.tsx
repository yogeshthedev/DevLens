import { Menu } from "lucide-react";

import { useTheme } from "../../hooks/use-theme";

type TopbarProps = {
  onMenuClick: () => void;
};

export function Topbar({
  onMenuClick,
}: TopbarProps) {
  const { theme, setTheme } = useTheme();

  return (
    <header className="flex h-14 items-center justify-between border-b border-border bg-background px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="rounded-md p-2 text-muted-foreground hover:bg-muted hover:text-foreground lg:hidden"
        >
          <Menu className="size-5" />
        </button>

        <p className="text-sm font-medium">
          Workspace
        </p>
      </div>

      <button
        type="button"
        onClick={() =>
          setTheme(theme === "dark" ? "light" : "dark")
        }
        className="rounded-md border border-border px-3 py-2 text-sm hover:bg-muted"
      >
        {theme === "dark" ? "Light" : "Dark"}
      </button>
    </header>
  );
}