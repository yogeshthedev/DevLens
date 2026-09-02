import { useEffect } from "react";
import { Copy, Plus, X } from "lucide-react";
import { useRequestStore, type WorkspaceTab } from "../store/request-store";
import { METHOD_COLORS } from "../constants";

export function WorkspaceTabs() {
  const tabs = useRequestStore((state) => state.tabs);
  const activeTabId = useRequestStore((state) => state.activeTabId);
  const setActiveTabId = useRequestStore((state) => state.setActiveTabId);
  const createTab = useRequestStore((state) => state.createTab);
  const closeTab = useRequestStore((state) => state.closeTab);
  const duplicateTab = useRequestStore((state) => state.duplicateTab);

  // Keyboard shortcut Ctrl+T (Cmd+T) for new tab
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "t") {
        // Prevent browser new tab only if inside app
        event.preventDefault();
        createTab();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [createTab]);

  return (
    <div className="flex items-center border-b border-border bg-muted/30 px-2 pt-2 gap-1 overflow-x-auto select-none">
      <div className="flex items-center gap-1 flex-1 min-w-0">
        {tabs.map((tab: WorkspaceTab) => {
          const isActive = tab.id === activeTabId;
          const method = tab.request.method || "GET";
          const methodStyle = METHOD_COLORS[method] || {
            text: "text-foreground",
            bg: "bg-muted",
          };

          return (
            <div
              key={tab.id}
              onClick={() => setActiveTabId(tab.id)}
              className={[
                "group relative flex items-center gap-2 rounded-t-lg border-t border-x px-3 py-2 text-xs font-medium cursor-pointer transition-all shrink-0 max-w-[200px]",
                isActive
                  ? "bg-background border-border text-foreground shadow-xs"
                  : "bg-muted/40 border-transparent text-muted-foreground hover:bg-muted hover:text-foreground",
              ].join(" ")}
            >
              {/* Method badge indicator */}
              <span
                className={[
                  "text-[10px] font-bold font-mono px-1 py-0.5 rounded",
                  methodStyle.bg,
                  methodStyle.text,
                ].join(" ")}
              >
                {method}
              </span>

              {/* Tab Title */}
              <span className="truncate flex-1 font-sans">{tab.name || "Untitled"}</span>

              {/* Tab Actions */}
              <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    duplicateTab(tab.id);
                  }}
                  title="Duplicate Tab"
                  className="rounded p-0.5 text-muted-foreground hover:text-foreground hover:bg-muted"
                >
                  <Copy className="size-3" />
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    closeTab(tab.id);
                  }}
                  title="Close Tab"
                  className="rounded p-0.5 text-muted-foreground hover:text-foreground hover:bg-muted"
                >
                  <X className="size-3" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* New Tab Button */}
      <button
        type="button"
        onClick={() => createTab()}
        title="New Request Tab (Ctrl+T)"
        className="flex items-center justify-center size-7 rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors shrink-0 mb-1"
      >
        <Plus className="size-4" />
      </button>
    </div>
  );
}
