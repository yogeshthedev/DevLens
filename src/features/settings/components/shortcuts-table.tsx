import { useState } from "react";
import { Keyboard, Search } from "lucide-react";

export function ShortcutsTable() {
  const [searchTerm, setSearchTerm] = useState("");

  const shortcuts = [
    {
      action: "Execute / Send Request",
      keys: ["Ctrl", "Enter"],
      macKeys: ["⌘", "Enter"],
      scope: "Request Builder",
    },
    {
      action: "Save Request to Collection",
      keys: ["Ctrl", "S"],
      macKeys: ["⌘", "S"],
      scope: "Request Builder",
    },
    {
      action: "Open Global Command Palette",
      keys: ["Ctrl", "K"],
      macKeys: ["⌘", "K"],
      scope: "Global",
    },
    {
      action: "Format JSON Document",
      keys: ["Alt", "Shift", "F"],
      macKeys: ["⌥", "⇧", "F"],
      scope: "JSON Viewer",
    },
    {
      action: "Toggle Dark / Light Theme",
      keys: ["Ctrl", "Shift", "T"],
      macKeys: ["⌘", "⇧", "T"],
      scope: "Global",
    },
  ];

  const filtered = shortcuts.filter(
    (s) =>
      s.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.scope.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div className="rounded-2xl border border-border bg-card/60 p-5 sm:p-6 shadow-2xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
            <Keyboard className="size-4 text-primary" />
            <span>Keyboard Shortcuts</span>
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Quick key combinations for fast navigation and actions.
          </p>
        </div>

        {/* Search Input */}
        <div className="flex items-center rounded-lg border border-border bg-background px-3 py-1.5 shadow-2xs max-w-xs w-full focus-within:border-primary transition-colors">
          <Search className="size-3.5 text-muted-foreground mr-2 shrink-0" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search shortcuts..."
            className="w-full bg-transparent text-xs text-foreground outline-none placeholder:text-muted-foreground/60"
          />
        </div>
      </div>

      <div className="rounded-xl border border-border bg-background overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-8 text-center text-xs text-muted-foreground">
            No shortcuts matching &quot;{searchTerm}&quot;
          </div>
        ) : (
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-border bg-muted/30 text-muted-foreground">
                <th className="px-4 py-2.5 font-semibold text-foreground">Action</th>
                <th className="px-4 py-2.5 font-semibold text-foreground">Windows / Linux</th>
                <th className="px-4 py-2.5 font-semibold text-foreground">macOS</th>
                <th className="px-4 py-2.5 font-semibold text-foreground">Scope</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((sc, i) => (
                <tr key={i} className="hover:bg-muted/20 transition-colors">
                  <td className="px-4 py-3 font-medium text-foreground">
                    {sc.action}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="flex items-center gap-1">
                      {sc.keys.map((k, kIdx) => (
                        <kbd
                          key={kIdx}
                          className="rounded-md border border-border bg-muted/50 px-2 py-0.5 font-mono text-[11px] font-bold text-foreground shadow-2xs"
                        >
                          {k}
                        </kbd>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="flex items-center gap-1">
                      {sc.macKeys.map((k, kIdx) => (
                        <kbd
                          key={kIdx}
                          className="rounded-md border border-border bg-muted/50 px-2 py-0.5 font-mono text-[11px] font-bold text-foreground shadow-2xs"
                        >
                          {k}
                        </kbd>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="inline-flex rounded-md bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                      {sc.scope}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
