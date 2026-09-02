import { Download, Search, Star, Trash2 } from "lucide-react";
import type { HistoryFilter } from "../types";
import { HTTP_METHODS } from "../../request-builder/constants";

type HistoryFiltersProps = {
  filter: HistoryFilter;
  onFilterChange: (filter: HistoryFilter) => void;
  onClearHistory: () => void;
  onExportHistory: () => void;
  totalCount: number;
  filteredCount: number;
};

export function HistoryFilters({
  filter,
  onFilterChange,
  onClearHistory,
  onExportHistory,
  totalCount,
  filteredCount,
}: HistoryFiltersProps) {
  return (
    <div className="space-y-3">
      {/* Top Search & Actions row */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Search input */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
          <input
            type="text"
            value={filter.search}
            onChange={(e) => onFilterChange({ ...filter, search: e.target.value })}
            placeholder="Search by URL or query param..."
            className="w-full rounded-lg border border-border bg-background py-2 pl-9 pr-4 text-xs outline-none focus:border-primary focus:ring-1 focus:ring-primary"
          />
        </div>

        {/* Global History Action buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onExportHistory}
            disabled={totalCount === 0}
            className="flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-2 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-50 transition-colors"
          >
            <Download className="size-3.5" />
            <span>Export JSON</span>
          </button>

          <button
            type="button"
            onClick={onClearHistory}
            disabled={totalCount === 0}
            className="flex items-center gap-1.5 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive hover:bg-destructive/20 disabled:opacity-50 transition-colors"
          >
            <Trash2 className="size-3.5" />
            <span>Clear All</span>
          </button>
        </div>
      </div>

      {/* Filter Pills row */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          {/* Method filter */}
          <span className="text-muted-foreground text-[11px] font-semibold uppercase mr-1">
            Method:
          </span>
          <button
            type="button"
            onClick={() => onFilterChange({ ...filter, method: "" })}
            className={[
              "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
              filter.method === ""
                ? "bg-foreground text-background font-semibold"
                : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground",
            ].join(" ")}
          >
            All
          </button>
          {HTTP_METHODS.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() =>
                onFilterChange({
                  ...filter,
                  method: filter.method === m ? "" : m,
                })
              }
              className={[
                "rounded-md px-2 py-1 text-xs font-mono font-bold transition-colors",
                filter.method === m
                  ? "bg-foreground text-background"
                  : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground",
              ].join(" ")}
            >
              {m}
            </button>
          ))}
        </div>

        {/* Starred Only Toggle */}
        <button
          type="button"
          onClick={() =>
            onFilterChange({ ...filter, starredOnly: !filter.starredOnly })
          }
          className={[
            "flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium border transition-colors",
            filter.starredOnly
              ? "bg-amber-500/10 border-amber-500/30 text-amber-500 font-semibold"
              : "border-border text-muted-foreground hover:bg-muted hover:text-foreground",
          ].join(" ")}
        >
          <Star className={`size-3.5 ${filter.starredOnly ? "fill-amber-500" : ""}`} />
          <span>Starred Only</span>
        </button>
      </div>

      {/* Results Count indicator */}
      {totalCount > 0 && (
        <div className="text-[11px] text-muted-foreground">
          Showing {filteredCount} of {totalCount} requests
        </div>
      )}
    </div>
  );
}
