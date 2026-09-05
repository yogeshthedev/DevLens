import { useState, memo } from "react";
import {
  ChevronRight,
  ChevronDown,
  Copy,
  Check,
} from "lucide-react";

type JsonTreeNodeProps = {
  keyName?: string;
  value: unknown;
  currentPath: string;
  depth: number;
  defaultExpanded?: boolean;
  searchFilter?: string;
  onSelectPath?: (path: string) => void;
};

const PAGE_SIZE = 40;

export const JsonTreeNode = memo(function JsonTreeNode({
  keyName,
  value,
  currentPath,
  depth,
  defaultExpanded = true,
  searchFilter = "",
  onSelectPath,
}: JsonTreeNodeProps) {
  const [isExpanded, setIsExpanded] = useState<boolean>(depth < 2 && defaultExpanded);
  const [copied, setCopied] = useState(false);
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);

  const isObject = value !== null && typeof value === "object";
  const isArray = Array.isArray(value);

  function handleCopyValue(e: React.MouseEvent) {
    e.stopPropagation();
    navigator.clipboard.writeText(
      typeof value === "object" ? JSON.stringify(value, null, 2) : String(value),
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  }

  function handleCopyPath(e: React.MouseEvent) {
    e.stopPropagation();
    if (onSelectPath) {
      onSelectPath(currentPath);
    }
  }

  // Primitive value renderer
  function renderPrimitive(val: unknown) {
    if (val === null) {
      return <span className="text-amber-500 font-mono italic">null</span>;
    }
    if (val === undefined) {
      return <span className="text-muted-foreground font-mono italic">undefined</span>;
    }
    if (typeof val === "boolean") {
      return (
        <span className="text-purple-600 dark:text-purple-400 font-mono font-semibold">
          {val ? "true" : "false"}
        </span>
      );
    }
    if (typeof val === "number") {
      return (
        <span className="text-blue-600 dark:text-blue-400 font-mono font-medium">
          {val}
        </span>
      );
    }
    if (typeof val === "string") {
      return (
        <span className="text-emerald-600 dark:text-emerald-400 font-mono break-all">
          &quot;{val}&quot;
        </span>
      );
    }
    return <span className="text-foreground font-mono">{String(val)}</span>;
  }

  if (!isObject) {
    // If search is active, check if this node matches
    if (searchFilter) {
      const lowerSearch = searchFilter.toLowerCase();
      const keyMatches = keyName?.toLowerCase().includes(lowerSearch);
      const valMatches = String(value).toLowerCase().includes(lowerSearch);
      if (!keyMatches && !valMatches) {
        return null;
      }
    }

    return (
      <div className="group flex items-start gap-1 py-0.5 px-1 rounded hover:bg-muted/30 text-xs font-mono transition-colors">
        {keyName !== undefined && (
          <span
            onClick={handleCopyPath}
            title={`Path: ${currentPath}`}
            className="text-foreground font-semibold shrink-0 cursor-pointer hover:underline"
          >
            &quot;{keyName}&quot;:
          </span>
        )}
        <div className="flex items-center gap-1.5 min-w-0">
          {renderPrimitive(value)}
          <button
            type="button"
            onClick={handleCopyValue}
            title="Copy value"
            className="opacity-0 group-hover:opacity-100 rounded p-0.5 text-muted-foreground hover:text-foreground hover:bg-muted transition-all cursor-pointer"
          >
            {copied ? <Check className="size-3 text-emerald-500" /> : <Copy className="size-3" />}
          </button>
        </div>
      </div>
    );
  }

  const entries = isArray
    ? (value as unknown[]).map((v, i) => [String(i), v] as const)
    : Object.entries(value as Record<string, unknown>);

  const itemCount = entries.length;
  const displayedEntries = entries.slice(0, visibleCount);
  const remainingCount = itemCount - displayedEntries.length;

  return (
    <div className="text-xs font-mono">
      {/* Node Header */}
      <div
        onClick={() => setIsExpanded(!isExpanded)}
        className="group flex items-center gap-1 py-0.5 px-1 rounded hover:bg-muted/40 cursor-pointer select-none transition-colors"
      >
        <button
          type="button"
          aria-label={isExpanded ? "Collapse" : "Expand"}
          className="text-muted-foreground group-hover:text-foreground shrink-0 p-0.5"
        >
          {isExpanded ? (
            <ChevronDown className="size-3.5" />
          ) : (
            <ChevronRight className="size-3.5" />
          )}
        </button>

        {keyName !== undefined && (
          <span
            onClick={handleCopyPath}
            title={`Path: ${currentPath}`}
            className="text-foreground font-semibold hover:underline"
          >
            &quot;{keyName}&quot;:
          </span>
        )}

        <span className="text-muted-foreground font-medium">
          {isArray ? `[` : `{`}
        </span>

        {!isExpanded && (
          <span className="rounded bg-muted px-1.5 py-0.2 text-[10px] text-muted-foreground font-mono">
            {itemCount} {isArray ? (itemCount === 1 ? "item" : "items") : (itemCount === 1 ? "key" : "keys")}
          </span>
        )}

        {!isExpanded && (
          <span className="text-muted-foreground font-medium">
            {isArray ? `]` : `}`}
          </span>
        )}

        <button
          type="button"
          onClick={handleCopyValue}
          title="Copy node JSON"
          className="opacity-0 group-hover:opacity-100 rounded p-0.5 text-muted-foreground hover:text-foreground hover:bg-muted ml-auto transition-all cursor-pointer"
        >
          {copied ? <Check className="size-3 text-emerald-500" /> : <Copy className="size-3" />}
        </button>
      </div>

      {/* Children list */}
      {isExpanded && (
        <div className="pl-4 border-l border-border/60 ml-2.5 my-0.5 space-y-0.5">
          {displayedEntries.map(([childKey, childVal]) => {
            const nextPath = isArray
              ? `${currentPath}[${childKey}]`
              : currentPath === "$"
                ? `$.${childKey}`
                : `${currentPath}.${childKey}`;

            return (
              <JsonTreeNode
                key={childKey}
                keyName={isArray ? undefined : childKey}
                value={childVal}
                currentPath={nextPath}
                depth={depth + 1}
                defaultExpanded={defaultExpanded}
                searchFilter={searchFilter}
                onSelectPath={onSelectPath}
              />
            );
          })}

          {/* Load More Pagination for huge arrays */}
          {remainingCount > 0 && (
            <div className="pt-1 pb-0.5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setVisibleCount((prev) => prev + PAGE_SIZE);
                }}
                className="text-[11px] font-semibold text-primary hover:underline cursor-pointer flex items-center gap-1"
              >
                <span>... Show more ({remainingCount} remaining)</span>
              </button>
            </div>
          )}

          <div className="text-muted-foreground font-medium py-0.5">
            {isArray ? `]` : `}`}
          </div>
        </div>
      )}
    </div>
  );
});
