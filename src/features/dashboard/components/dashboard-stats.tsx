import {
  Folder,
  Send,
  History,
  Layers,
  Clock,
  TrendingUp,
} from "lucide-react";
import { useCollectionsStore } from "../../collections/store/collections-store";
import { useEnvironmentsStore } from "../../environments/store/environments-store";
import { useHistoryStore } from "../../history/store/history-store";
import { formatDuration } from "../../request-builder/utils/formatters";

export function DashboardStats() {
  const collections = useCollectionsStore((state) => state.collections);
  const environments = useEnvironmentsStore((state) => state.environments);
  const activeEnvironmentId = useEnvironmentsStore(
    (state) => state.activeEnvironmentId,
  );
  const historyEntries = useHistoryStore((state) => state.entries);

  // Total saved requests in all collections
  const totalSavedRequests = collections.reduce((acc, col) => {
    const rootReqs = col.requests.length;
    const folderReqs = col.folders.reduce(
      (fAcc, f) => fAcc + f.requests.length,
      0,
    );
    return acc + rootReqs + folderReqs;
  }, 0);

  // Active environment
  const activeEnv = environments.find((e) => e.id === activeEnvironmentId);

  // History stats
  const totalHistory = historyEntries.length;
  const successes = historyEntries.filter(
    (e) => e.status >= 200 && e.status < 400,
  ).length;
  const successRate =
    totalHistory > 0 ? Math.round((successes / totalHistory) * 100) : 100;

  const validDurations = historyEntries.filter((e) => e.duration > 0);
  const avgDuration =
    validDurations.length > 0
      ? validDurations.reduce((sum, e) => sum + e.duration, 0) /
        validDurations.length
      : 0;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
      {/* Collections */}
      <div className="rounded-xl border border-border bg-background p-3.5 shadow-2xs">
        <div className="flex items-center justify-between text-muted-foreground mb-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider">
            Collections
          </span>
          <Folder className="size-3.5 text-blue-500" />
        </div>
        <p className="text-xl font-bold font-mono text-foreground">
          {collections.length}
        </p>
      </div>

      {/* Saved Requests */}
      <div className="rounded-xl border border-border bg-background p-3.5 shadow-2xs">
        <div className="flex items-center justify-between text-muted-foreground mb-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider">
            Saved APIs
          </span>
          <Send className="size-3.5 text-indigo-500" />
        </div>
        <p className="text-xl font-bold font-mono text-foreground">
          {totalSavedRequests}
        </p>
      </div>

      {/* Active Environment */}
      <div className="rounded-xl border border-border bg-background p-3.5 shadow-2xs">
        <div className="flex items-center justify-between text-muted-foreground mb-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider">
            Active Env
          </span>
          <Layers className="size-3.5 text-emerald-500" />
        </div>
        <p className="text-sm font-bold truncate text-foreground mt-1">
          {activeEnv ? activeEnv.name : "None"}
        </p>
      </div>

      {/* Total Executions */}
      <div className="rounded-xl border border-border bg-background p-3.5 shadow-2xs">
        <div className="flex items-center justify-between text-muted-foreground mb-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider">
            Total Calls
          </span>
          <History className="size-3.5 text-purple-500" />
        </div>
        <p className="text-xl font-bold font-mono text-foreground">
          {totalHistory}
        </p>
      </div>

      {/* Success Rate */}
      <div className="rounded-xl border border-border bg-background p-3.5 shadow-2xs">
        <div className="flex items-center justify-between text-muted-foreground mb-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider">
            Success Rate
          </span>
          <TrendingUp className="size-3.5 text-emerald-500" />
        </div>
        <p className="text-xl font-bold font-mono text-foreground">
          {successRate}%
        </p>
      </div>

      {/* Avg Latency */}
      <div className="rounded-xl border border-border bg-background p-3.5 shadow-2xs">
        <div className="flex items-center justify-between text-muted-foreground mb-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider">
            Avg Latency
          </span>
          <Clock className="size-3.5 text-amber-500" />
        </div>
        <p className="text-xl font-bold font-mono text-foreground">
          {totalHistory > 0 ? formatDuration(avgDuration) : "--"}
        </p>
      </div>
    </div>
  );
}
