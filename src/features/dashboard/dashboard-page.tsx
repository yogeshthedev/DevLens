import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Send,
  Plus,
  Play,
  History,
  Folder,
  Globe,
  Braces,
  Split,
  Settings,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Layers,
  Clock,
  TrendingUp,
  FolderPlus,
} from "lucide-react";
import { useCollectionsStore } from "../collections/store/collections-store";
import { useEnvironmentsStore } from "../environments/store/environments-store";
import { useHistoryStore } from "../history/store/history-store";
import { useRequestStore } from "../request-builder/store/request-store";
import { executeRequest } from "../request-builder/services/request-executor";
import { formatDuration } from "../request-builder/utils/formatters";
import { METHOD_COLORS } from "../request-builder/constants";

export function DashboardFeaturePage() {
  const navigate = useNavigate();

  // Stores
  const collections = useCollectionsStore((state) => state.collections);
  const setSelectedCollectionId = useCollectionsStore(
    (state) => state.setSelectedCollectionId,
  );
  const environments = useEnvironmentsStore((state) => state.environments);
  const activeEnvironmentId = useEnvironmentsStore(
    (state) => state.activeEnvironmentId,
  );
  const historyEntries = useHistoryStore((state) => state.entries);
  const loadRequest = useRequestStore((state) => state.loadRequest);

  // Quick Ping in Hero
  const [quickUrl, setQuickUrl] = useState("");
  const [quickMethod, setQuickMethod] = useState<"GET" | "POST">("GET");
  const [loading, setLoading] = useState(false);
  const [quickResult, setQuickResult] = useState<{
    status: number;
    duration: number;
    bodySummary: string;
  } | null>(null);
  const [quickError, setQuickError] = useState<string | null>(null);

  // Derived metrics
  const totalSavedEndpoints = collections.reduce((acc, col) => {
    return (
      acc +
      col.requests.length +
      col.folders.reduce((fAcc, f) => fAcc + f.requests.length, 0)
    );
  }, 0);

  const activeEnv = environments.find((e) => e.id === activeEnvironmentId);

  const recentHistory = historyEntries.slice(0, 6);
  const totalCalls = historyEntries.length;
  const successfulCalls = historyEntries.filter(
    (e) => e.status >= 200 && e.status < 400,
  ).length;
  const successPercentage =
    totalCalls > 0 ? Math.round((successfulCalls / totalCalls) * 100) : 100;

  const validDurations = historyEntries.filter((e) => e.duration > 0);
  const avgDuration =
    validDurations.length > 0
      ? validDurations.reduce((sum, e) => sum + e.duration, 0) /
        validDurations.length
      : 0;

  async function handleQuickPing(e: React.FormEvent) {
    e.preventDefault();
    if (!quickUrl.trim()) return;

    setLoading(true);
    setQuickError(null);
    setQuickResult(null);

    try {
      const res = await executeRequest({
        method: quickMethod,
        url: quickUrl.trim(),
        params: [],
        headers: [],
        body: { type: "none" },
        auth: { type: "none" },
      });

      setQuickResult({
        status: res.status,
        duration: res.duration,
        bodySummary:
          res.body.slice(0, 180) + (res.body.length > 180 ? "..." : ""),
      });
    } catch (err) {
      setQuickError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setLoading(false);
    }
  }

  function handleOpenRecent(entry: (typeof historyEntries)[0]) {
    loadRequest(
      entry.request,
      `${entry.request.method} ${entry.request.url.slice(0, 24)}`,
    );
    navigate("/request");
  }

  function handleOpenCollection(id: string) {
    setSelectedCollectionId(id);
    navigate("/collections");
  }

  return (
    <div className="w-full space-y-6">
      {/* 1. Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <span className="inline-flex size-7 items-center justify-center rounded-lg bg-foreground text-background font-mono text-xs font-bold">
              DL
            </span>
            <span>Workspace Overview</span>
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            API testing workspace with real-time MongoDB persistence and CORS proxy.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/collections"
            className="flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <FolderPlus className="size-3.5" />
            <span>New Collection</span>
          </Link>

          <Link
            to="/request"
            className="flex items-center gap-1.5 rounded-lg bg-foreground px-3.5 py-1.5 text-xs font-semibold text-background hover:opacity-90 transition-opacity shadow-2xs"
          >
            <Plus className="size-3.5" />
            <span>New Request</span>
          </Link>
        </div>
      </div>

      {/* 2. Full-Width Metrics Grid (4 Metric Tiles) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        {/* Collections & Saved Endpoints */}
        <Link
          to="/collections"
          className="rounded-xl border border-border bg-background p-4 shadow-2xs hover:border-primary/40 hover:bg-muted/10 transition-all flex items-center justify-between"
        >
          <div className="space-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Collections
            </span>
            <p className="text-xl font-bold font-mono text-foreground">
              {collections.length}
            </p>
            <span className="text-[11px] text-muted-foreground block">
              {totalSavedEndpoints} saved endpoint{totalSavedEndpoints === 1 ? "" : "s"}
            </span>
          </div>
          <div className="size-10 rounded-xl bg-blue-500/10 text-blue-500 border border-blue-500/20 flex items-center justify-center">
            <Folder className="size-5" />
          </div>
        </Link>

        {/* API Activity */}
        <Link
          to="/history"
          className="rounded-xl border border-border bg-background p-4 shadow-2xs hover:border-primary/40 hover:bg-muted/10 transition-all flex items-center justify-between"
        >
          <div className="space-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              API Calls
            </span>
            <p className="text-xl font-bold font-mono text-foreground">
              {totalCalls}
            </p>
            <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium block">
              {successPercentage}% success rate
            </span>
          </div>
          <div className="size-10 rounded-xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 flex items-center justify-center">
            <TrendingUp className="size-5" />
          </div>
        </Link>

        {/* Average Latency */}
        <div className="rounded-xl border border-border bg-background p-4 shadow-2xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Avg Latency
            </span>
            <p className="text-xl font-bold font-mono text-foreground">
              {totalCalls > 0 ? formatDuration(avgDuration) : "--"}
            </p>
            <span className="text-[11px] text-muted-foreground block">
              Across all requests
            </span>
          </div>
          <div className="size-10 rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/20 flex items-center justify-center">
            <Clock className="size-5" />
          </div>
        </div>

        {/* Environment */}
        <Link
          to="/environments"
          className="rounded-xl border border-border bg-background p-4 shadow-2xs hover:border-primary/40 hover:bg-muted/10 transition-all flex items-center justify-between"
        >
          <div className="space-y-1 min-w-0 pr-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Environment
            </span>
            <p className="text-sm font-bold truncate text-foreground">
              {activeEnv ? activeEnv.name : "No active environment"}
            </p>
            <span className="text-[11px] text-muted-foreground block">
              {environments.length} available
            </span>
          </div>
          <div className="size-10 rounded-xl bg-purple-500/10 text-purple-500 border border-purple-500/20 flex items-center justify-center shrink-0">
            <Globe className="size-5" />
          </div>
        </Link>
      </div>

      {/* 3. Main Workspace Area (Full Width 2-Column Grid) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Section (7 cols): Instant Endpoint Tester & Recent History */}
        <div className="lg:col-span-7 space-y-5">
          {/* Fast Endpoint Tester Bar */}
          <div className="rounded-xl border border-border bg-background p-4 sm:p-5 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold text-foreground flex items-center gap-2">
                <Send className="size-3.5 text-primary" />
                <span>Quick Endpoint Tester</span>
              </h2>
              <span className="text-[11px] text-muted-foreground hidden sm:inline">
                Instant response check
              </span>
            </div>

            <form
              onSubmit={handleQuickPing}
              className="flex flex-col sm:flex-row items-stretch gap-2"
            >
              <div className="flex items-center rounded-lg border border-border bg-background shadow-2xs overflow-hidden flex-1 focus-within:border-primary transition-colors">
                <select
                  value={quickMethod}
                  onChange={(e) =>
                    setQuickMethod(e.target.value as "GET" | "POST")
                  }
                  className="bg-muted/40 px-3 py-2 text-xs font-mono font-bold text-foreground outline-none border-r border-border cursor-pointer shrink-0"
                >
                  <option value="GET">GET</option>
                  <option value="POST">POST</option>
                </select>

                <input
                  type="text"
                  value={quickUrl}
                  onChange={(e) => setQuickUrl(e.target.value)}
                  placeholder="https://api.example.com/v1/health"
                  className="w-full bg-transparent px-3 py-2 font-mono text-xs text-foreground outline-none placeholder:text-muted-foreground/50"
                />
              </div>

              <button
                type="submit"
                disabled={loading || !quickUrl.trim()}
                className="flex items-center justify-center gap-1.5 rounded-lg bg-foreground px-5 py-2 text-xs font-semibold text-background hover:opacity-90 disabled:opacity-40 transition-all shrink-0 shadow-2xs cursor-pointer"
              >
                {loading ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Play className="size-3.5 fill-current" />
                )}
                <span>{loading ? "Sending..." : "Send"}</span>
              </button>
            </form>

            {/* Quick Result Preview */}
            {quickResult && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-lg bg-muted/40 border border-border p-3 text-xs">
                <div className="flex items-center gap-2.5 min-w-0">
                  <CheckCircle2 className="size-4 text-emerald-500 shrink-0" />
                  <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                    {quickResult.status} OK
                  </span>
                  <span className="font-mono text-muted-foreground text-[11px]">
                    ({formatDuration(quickResult.duration)})
                  </span>
                  <span className="font-mono text-muted-foreground truncate text-[11px] max-w-sm hidden md:inline">
                    {quickResult.bodySummary}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    loadRequest({ method: quickMethod, url: quickUrl });
                    navigate("/request");
                  }}
                  className="text-[11px] font-semibold text-primary hover:underline self-end sm:self-auto shrink-0 flex items-center gap-1"
                >
                  <span>Open in Builder</span>
                  <ArrowRight className="size-3" />
                </button>
              </div>
            )}

            {quickError && (
              <div className="flex items-center gap-2 rounded-lg bg-rose-500/10 border border-rose-500/20 p-3 text-xs text-rose-600 dark:text-rose-400">
                <AlertCircle className="size-4 shrink-0" />
                <span className="font-mono">{quickError}</span>
              </div>
            )}
          </div>

          {/* Recent Executions Feed */}
          <div className="rounded-xl border border-border bg-background p-4 sm:p-5 shadow-2xs space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-border">
              <h2 className="text-xs font-bold tracking-tight text-foreground flex items-center gap-2">
                <History className="size-3.5 text-primary" />
                <span>Recent Executions</span>
              </h2>
              <Link
                to="/history"
                className="text-[11px] font-medium text-muted-foreground hover:text-foreground flex items-center gap-1"
              >
                <span>View all history</span>
                <ArrowRight className="size-3" />
              </Link>
            </div>

            {recentHistory.length === 0 ? (
              <div className="py-8 text-center text-xs text-muted-foreground border border-dashed border-border rounded-lg p-4">
                <History className="size-6 mx-auto mb-2 opacity-30 text-muted-foreground" />
                <p className="font-semibold text-foreground">No executions yet</p>
                <p className="mt-0.5 text-[11px]">Requests you execute will automatically appear here.</p>
              </div>
            ) : (
              <div className="divide-y divide-border/60">
                {recentHistory.map((item) => {
                  const methodColor = METHOD_COLORS[item.request.method] || {
                    bg: "bg-muted",
                    text: "text-foreground",
                  };
                  const isSuccess = item.status >= 200 && item.status < 400;

                  return (
                    <div
                      key={item.id}
                      onClick={() => handleOpenRecent(item)}
                      className="group flex items-center justify-between py-2.5 px-1.5 hover:bg-muted/40 rounded-lg cursor-pointer transition-colors text-xs"
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1 mr-2">
                        <span
                          className={`px-1.5 py-0.5 rounded font-mono text-[10px] font-bold shrink-0 ${methodColor.bg} ${methodColor.text}`}
                        >
                          {item.request.method}
                        </span>
                        <span className="font-mono text-foreground truncate text-[11px]">
                          {item.request.url}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`font-mono text-[10px] font-bold ${
                            isSuccess
                              ? "text-emerald-600 dark:text-emerald-400"
                              : "text-rose-500"
                          }`}
                        >
                          {item.status || "ERR"}
                        </span>
                        <span className="font-mono text-[10px] text-muted-foreground hidden sm:inline">
                          {formatDuration(item.duration)}
                        </span>
                        <ArrowRight className="size-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Section (5 cols): Collections & Workspace Tools */}
        <div className="lg:col-span-5 space-y-5">
          {/* Active Collections List */}
          <div className="rounded-xl border border-border bg-background p-4 sm:p-5 shadow-2xs space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-border">
              <h2 className="text-xs font-bold tracking-tight text-foreground flex items-center gap-2">
                <Folder className="size-3.5 text-blue-500" />
                <span>Collections</span>
              </h2>
              <Link
                to="/collections"
                className="text-[11px] font-medium text-muted-foreground hover:text-foreground flex items-center gap-1"
              >
                <span>Manage</span>
                <ArrowRight className="size-3" />
              </Link>
            </div>

            {collections.length === 0 ? (
              <div className="py-8 text-center text-xs text-muted-foreground border border-dashed border-border rounded-lg p-4">
                <Folder className="size-6 mx-auto mb-2 opacity-30 text-muted-foreground" />
                <p className="font-semibold text-foreground">No collections yet</p>
                <p className="mt-0.5 text-[11px]">Create collections to group and organize API requests.</p>
                <Link
                  to="/collections"
                  className="mt-3 inline-flex items-center gap-1 rounded-md bg-muted px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted/80"
                >
                  <Plus className="size-3.5" />
                  <span>Create First Collection</span>
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-border/60">
                {collections.slice(0, 4).map((col) => {
                  const reqCount =
                    col.requests.length +
                    col.folders.reduce((acc, f) => acc + f.requests.length, 0);

                  return (
                    <div
                      key={col.id}
                      onClick={() => handleOpenCollection(col.id)}
                      className="group flex items-center justify-between py-2.5 px-1.5 hover:bg-muted/40 rounded-lg cursor-pointer transition-colors text-xs"
                    >
                      <div className="min-w-0 mr-2">
                        <span className="font-semibold text-foreground truncate block">
                          {col.name}
                        </span>
                        <span className="text-[10px] text-muted-foreground truncate block">
                          {col.folders.length} folder{col.folders.length === 1 ? "" : "s"} • {reqCount} request{reqCount === 1 ? "" : "s"}
                        </span>
                      </div>

                      <ArrowRight className="size-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Quick Launch Workspace Tools */}
          <div className="rounded-xl border border-border bg-background p-4 sm:p-5 shadow-2xs space-y-3">
            <h2 className="text-xs font-bold tracking-tight text-foreground flex items-center gap-2 pb-2 border-b border-border">
              <Layers className="size-3.5 text-primary" />
              <span>Workspace Tools</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {/* Request Builder */}
              <Link
                to="/request"
                className="group rounded-lg border border-border bg-muted/10 p-3 hover:border-primary/50 hover:bg-muted/30 transition-all flex items-center gap-2.5"
              >
                <div className="flex size-8 items-center justify-center rounded-md border text-indigo-500 bg-indigo-500/10 border-indigo-500/20 shrink-0">
                  <Send className="size-3.5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-xs font-bold text-foreground group-hover:text-primary transition-colors truncate">
                    Request Builder
                  </h3>
                  <p className="text-[10px] text-muted-foreground truncate">
                    HTTP calls & headers
                  </p>
                </div>
              </Link>

              {/* Environments */}
              <Link
                to="/environments"
                className="group rounded-lg border border-border bg-muted/10 p-3 hover:border-primary/50 hover:bg-muted/30 transition-all flex items-center gap-2.5"
              >
                <div className="flex size-8 items-center justify-center rounded-md border text-emerald-500 bg-emerald-500/10 border-emerald-500/20 shrink-0">
                  <Globe className="size-3.5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-xs font-bold text-foreground group-hover:text-primary transition-colors truncate">
                    Environments
                  </h3>
                  <p className="text-[10px] text-muted-foreground truncate">
                    Manage variables
                  </p>
                </div>
              </Link>

              {/* JSON Viewer */}
              <Link
                to="/json-viewer"
                className="group rounded-lg border border-border bg-muted/10 p-3 hover:border-primary/50 hover:bg-muted/30 transition-all flex items-center gap-2.5"
              >
                <div className="flex size-8 items-center justify-center rounded-md border text-purple-500 bg-purple-500/10 border-purple-500/20 shrink-0">
                  <Braces className="size-3.5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-xs font-bold text-foreground group-hover:text-primary transition-colors truncate">
                    JSON Viewer
                  </h3>
                  <p className="text-[10px] text-muted-foreground truncate">
                    Tree & Schema
                  </p>
                </div>
              </Link>

              {/* Diff Viewer */}
              <Link
                to="/diff"
                className="group rounded-lg border border-border bg-muted/10 p-3 hover:border-primary/50 hover:bg-muted/30 transition-all flex items-center gap-2.5"
              >
                <div className="flex size-8 items-center justify-center rounded-md border text-amber-500 bg-amber-500/10 border-amber-500/20 shrink-0">
                  <Split className="size-3.5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-xs font-bold text-foreground group-hover:text-primary transition-colors truncate">
                    Diff Viewer
                  </h3>
                  <p className="text-[10px] text-muted-foreground truncate">
                    Side-by-side compare
                  </p>
                </div>
              </Link>

              {/* Settings */}
              <Link
                to="/settings"
                className="col-span-1 sm:col-span-2 group rounded-lg border border-border bg-muted/10 p-2.5 hover:border-primary/50 hover:bg-muted/30 transition-all flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-2 text-muted-foreground group-hover:text-foreground">
                  <Settings className="size-3.5" />
                  <span className="font-semibold text-[11px]">Preferences & Keyboard Shortcuts</span>
                </div>
                <ArrowRight className="size-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
