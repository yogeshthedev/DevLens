import { useMemo, useState } from "react";
import { Activity, Clock, Database, History, TrendingUp } from "lucide-react";
import { useHistoryStore } from "./store/history-store";
import type { HistoryFilter } from "./types";
import { HistoryFilters } from "./components/history-filters";
import { HistoryList } from "./components/history-list";
import { formatBytes, formatDuration } from "../request-builder/utils/formatters";

export function HistoryFeaturePage() {
  const entries = useHistoryStore((state) => state.entries);
  const deleteEntry = useHistoryStore((state) => state.deleteEntry);
  const clearHistory = useHistoryStore((state) => state.clearHistory);
  const toggleStar = useHistoryStore((state) => state.toggleStar);
  const exportHistoryJson = useHistoryStore((state) => state.exportHistoryJson);

  const [filter, setFilter] = useState<HistoryFilter>({
    search: "",
    method: "",
    statusGroup: "all",
    starredOnly: false,
  });

  // Calculate summary metrics
  const stats = useMemo(() => {
    const total = entries.length;
    if (total === 0) {
      return { total: 0, successRate: 0, avgDuration: 0, totalBytes: 0 };
    }

    const successes = entries.filter((e) => e.status >= 200 && e.status < 400).length;
    const successRate = Math.round((successes / total) * 100);

    const validDurations = entries.filter((e) => e.duration > 0);
    const totalDuration = validDurations.reduce((sum, e) => sum + e.duration, 0);
    const avgDuration = validDurations.length > 0 ? totalDuration / validDurations.length : 0;

    const totalBytes = entries.reduce((sum, e) => sum + (e.size || 0), 0);

    return { total, successRate, avgDuration, totalBytes };
  }, [entries]);

  // Filtered entries
  const filteredEntries = useMemo(() => {
    return entries.filter((entry) => {
      // Search term
      if (filter.search.trim()) {
        const q = filter.search.toLowerCase();
        const urlMatch = entry.request.url.toLowerCase().includes(q);
        const methodMatch = entry.request.method.toLowerCase().includes(q);
        if (!urlMatch && !methodMatch) return false;
      }

      // Method filter
      if (filter.method && entry.request.method !== filter.method) {
        return false;
      }

      // Starred filter
      if (filter.starredOnly && !entry.isStarred) {
        return false;
      }

      return true;
    });
  }, [entries, filter]);

  function handleExport() {
    const json = exportHistoryJson();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `devlens-history-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function handleClear() {
    if (window.confirm("Are you sure you want to clear all request history?")) {
      clearHistory();
    }
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <History className="size-5" />
            <span>Request History</span>
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Chronological audit log of all HTTP requests executed in DevLens.
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      {entries.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="rounded-xl border border-border bg-background p-3.5 shadow-2xs">
            <div className="flex items-center justify-between text-muted-foreground mb-1">
              <span className="text-[11px] font-medium uppercase">Total Requests</span>
              <Activity className="size-3.5" />
            </div>
            <p className="text-xl font-bold font-mono text-foreground">{stats.total}</p>
          </div>

          <div className="rounded-xl border border-border bg-background p-3.5 shadow-2xs">
            <div className="flex items-center justify-between text-muted-foreground mb-1">
              <span className="text-[11px] font-medium uppercase">Success Rate</span>
              <TrendingUp className="size-3.5 text-emerald-500" />
            </div>
            <p className="text-xl font-bold font-mono text-foreground">{stats.successRate}%</p>
          </div>

          <div className="rounded-xl border border-border bg-background p-3.5 shadow-2xs">
            <div className="flex items-center justify-between text-muted-foreground mb-1">
              <span className="text-[11px] font-medium uppercase">Avg Latency</span>
              <Clock className="size-3.5 text-blue-500" />
            </div>
            <p className="text-xl font-bold font-mono text-foreground">
              {formatDuration(stats.avgDuration)}
            </p>
          </div>

          <div className="rounded-xl border border-border bg-background p-3.5 shadow-2xs">
            <div className="flex items-center justify-between text-muted-foreground mb-1">
              <span className="text-[11px] font-medium uppercase">Transferred</span>
              <Database className="size-3.5 text-purple-500" />
            </div>
            <p className="text-xl font-bold font-mono text-foreground">
              {formatBytes(stats.totalBytes)}
            </p>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="rounded-xl border border-border bg-background p-4 shadow-2xs">
        <HistoryFilters
          filter={filter}
          onFilterChange={setFilter}
          onClearHistory={handleClear}
          onExportHistory={handleExport}
          totalCount={entries.length}
          filteredCount={filteredEntries.length}
        />
      </div>

      {/* History List */}
      <HistoryList
        entries={filteredEntries}
        onDelete={deleteEntry}
        onToggleStar={toggleStar}
      />
    </div>
  );
}
