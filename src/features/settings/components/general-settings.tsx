import { Sun, Moon, Laptop, Layout, Save, Clock } from "lucide-react";
import { useSettingsStore } from "../store/settings-store";
import { useTheme } from "../../../hooks/use-theme";

export function GeneralSettings() {
  const theme = useSettingsStore((state) => state.theme);
  const setThemeStore = useSettingsStore((state) => state.setTheme);
  const density = useSettingsStore((state) => state.density);
  const setDensity = useSettingsStore((state) => state.setDensity);
  const autoSaveTabs = useSettingsStore((state) => state.autoSaveTabs);
  const setAutoSaveTabs = useSettingsStore((state) => state.setAutoSaveTabs);
  const historyLimit = useSettingsStore((state) => state.historyLimit);
  const setHistoryLimit = useSettingsStore((state) => state.setHistoryLimit);

  const { setTheme: setAppTheme } = useTheme();

  function handleThemeChange(newTheme: "dark" | "light" | "system") {
    setThemeStore(newTheme);
    if (newTheme === "system") {
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      setAppTheme(prefersDark ? "dark" : "light");
    } else {
      setAppTheme(newTheme);
    }
  }

  return (
    <div className="space-y-6">
      {/* Card 1: Appearance */}
      <div className="rounded-2xl border border-border bg-card/60 p-5 sm:p-6 shadow-2xs space-y-5">
        <div>
          <h2 className="text-sm font-bold text-foreground">Appearance</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Choose how DevLens looks on your screen.
          </p>
        </div>

        <div className="divide-y divide-border/60">
          {/* Theme Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-4 first:pt-0">
            <div>
              <span className="block text-xs font-semibold text-foreground">
                Color Theme
              </span>
              <span className="block text-xs text-muted-foreground">
                Select dark, light, or follow your operating system.
              </span>
            </div>

            {/* Segmented Theme Switcher */}
            <div className="inline-flex items-center rounded-lg border border-border bg-muted/40 p-1 self-start sm:self-auto shrink-0">
              <button
                type="button"
                onClick={() => handleThemeChange("light")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                  theme === "light"
                    ? "bg-background text-foreground shadow-2xs font-bold"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Sun className="size-3.5 text-amber-500" />
                <span>Light</span>
              </button>

              <button
                type="button"
                onClick={() => handleThemeChange("dark")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                  theme === "dark"
                    ? "bg-background text-foreground shadow-2xs font-bold"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Moon className="size-3.5 text-blue-400" />
                <span>Dark</span>
              </button>

              <button
                type="button"
                onClick={() => handleThemeChange("system")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                  theme === "system"
                    ? "bg-background text-foreground shadow-2xs font-bold"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Laptop className="size-3.5" />
                <span>System</span>
              </button>
            </div>
          </div>

          {/* Density Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-4">
            <div className="flex items-start gap-2.5">
              <Layout className="size-4 text-muted-foreground mt-0.5 shrink-0" />
              <div>
                <span className="block text-xs font-semibold text-foreground">
                  Interface Density
                </span>
                <span className="block text-xs text-muted-foreground">
                  Control padding and row heights across tables and editors.
                </span>
              </div>
            </div>

            <div className="inline-flex items-center rounded-lg border border-border bg-muted/40 p-1 self-start sm:self-auto shrink-0">
              <button
                type="button"
                onClick={() => setDensity("comfortable")}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                  density === "comfortable"
                    ? "bg-background text-foreground shadow-2xs font-bold"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Comfortable
              </button>
              <button
                type="button"
                onClick={() => setDensity("compact")}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                  density === "compact"
                    ? "bg-background text-foreground shadow-2xs font-bold"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Compact
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Card 2: Workspace Defaults */}
      <div className="rounded-2xl border border-border bg-card/60 p-5 sm:p-6 shadow-2xs space-y-5">
        <div>
          <h2 className="text-sm font-bold text-foreground">Workspace Defaults</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Configure tab caching and execution history retention.
          </p>
        </div>

        <div className="divide-y divide-border/60">
          {/* Auto-Save Tabs Row */}
          <div className="flex items-center justify-between gap-3 py-4 first:pt-0">
            <div className="flex items-start gap-2.5">
              <Save className="size-4 text-muted-foreground mt-0.5 shrink-0" />
              <div>
                <span className="block text-xs font-semibold text-foreground">
                  Auto-Save Open Tabs
                </span>
                <span className="block text-xs text-muted-foreground">
                  Preserve open request tabs and draft bodies across page reloads.
                </span>
              </div>
            </div>

            <label className="relative inline-flex items-center cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={autoSaveTabs}
                onChange={(e) => setAutoSaveTabs(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-10 h-5.5 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-foreground after:rounded-full after:h-4.5 after:w-4.5 after:transition-all peer-checked:bg-primary border border-border"></div>
            </label>
          </div>

          {/* History Limit Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-4 last:pb-0">
            <div className="flex items-start gap-2.5">
              <Clock className="size-4 text-muted-foreground mt-0.5 shrink-0" />
              <div>
                <span className="block text-xs font-semibold text-foreground">
                  History Retention Limit
                </span>
                <span className="block text-xs text-muted-foreground">
                  Maximum number of executed request logs retained in local storage.
                </span>
              </div>
            </div>

            <select
              value={historyLimit}
              onChange={(e) => setHistoryLimit(Number(e.target.value))}
              className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground outline-none cursor-pointer self-start sm:self-auto shrink-0 shadow-2xs"
            >
              <option value="50">50 requests</option>
              <option value="100">100 requests</option>
              <option value="200">200 requests</option>
              <option value="500">500 requests</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}
