import { useState, useDeferredValue } from "react";
import {
  Search,
  Maximize2,
  Minimize2,
  Copy,
  Check,
  Code,
} from "lucide-react";
import { JsonTreeNode } from "./json-tree-node";

type JsonTreeViewProps = {
  data: unknown;
};

export function JsonTreeView({ data }: JsonTreeViewProps) {
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const [expandAllKey, setExpandAllKey] = useState<number>(0);
  const [isDefaultExpanded, setIsDefaultExpanded] = useState<boolean>(true);
  const [selectedPath, setSelectedPath] = useState<string>("$");
  const [copiedPath, setCopiedPath] = useState(false);

  function handleExpandAll() {
    setIsDefaultExpanded(true);
    setExpandAllKey((k) => k + 1);
  }

  function handleCollapseAll() {
    setIsDefaultExpanded(false);
    setExpandAllKey((k) => k + 1);
  }

  function handleCopyPath() {
    navigator.clipboard.writeText(selectedPath);
    setCopiedPath(true);
    setTimeout(() => setCopiedPath(false), 1200);
  }

  return (
    <div className="space-y-3">
      {/* Search & Collapse Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-2.5 size-3.5 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search keys or values..."
            className="w-full rounded-lg border border-border bg-background py-1.5 pl-8 pr-3 text-xs outline-none focus:border-primary shadow-2xs"
          />
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleExpandAll}
            className="flex items-center gap-1 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:bg-muted hover:text-foreground transition-colors shadow-2xs cursor-pointer"
          >
            <Maximize2 className="size-3" />
            <span>Expand All</span>
          </button>

          <button
            type="button"
            onClick={handleCollapseAll}
            className="flex items-center gap-1 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:bg-muted hover:text-foreground transition-colors shadow-2xs cursor-pointer"
          >
            <Minimize2 className="size-3" />
            <span>Collapse All</span>
          </button>
        </div>
      </div>

      {/* JSONPath status indicator */}
      {selectedPath && (
        <div className="flex items-center justify-between gap-2 rounded-lg bg-muted/40 px-3 py-1.5 text-[11px] font-mono border border-border">
          <div className="flex items-center gap-1.5 min-w-0">
            <Code className="size-3 text-primary shrink-0" />
            <span className="text-muted-foreground font-semibold">JSONPath:</span>
            <span className="text-foreground truncate font-semibold">{selectedPath}</span>
          </div>

          <button
            type="button"
            onClick={handleCopyPath}
            title="Copy JSONPath"
            className="flex items-center gap-1 rounded px-1.5 py-0.5 text-muted-foreground hover:text-foreground hover:bg-muted shrink-0 cursor-pointer"
          >
            {copiedPath ? (
              <Check className="size-3 text-emerald-500" />
            ) : (
              <Copy className="size-3" />
            )}
            <span className="text-[10px]">Copy Path</span>
          </button>
        </div>
      )}

      {/* Tree Content Container */}
      <div className="rounded-xl border border-border bg-background p-4 overflow-x-auto min-h-[380px] shadow-2xs">
        <JsonTreeNode
          key={expandAllKey}
          value={data}
          currentPath="$"
          depth={0}
          defaultExpanded={isDefaultExpanded}
          searchFilter={deferredSearch}
          onSelectPath={setSelectedPath}
        />
      </div>
    </div>
  );
}
