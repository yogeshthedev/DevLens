import { Link, useNavigate } from "react-router-dom";
import { History, ArrowRight, Play } from "lucide-react";
import { useHistoryStore } from "../../history/store/history-store";
import { useRequestStore } from "../../request-builder/store/request-store";
import { formatDuration } from "../../request-builder/utils/formatters";
import { METHOD_COLORS } from "../../request-builder/constants";

export function DashboardRecentRequests() {
  const navigate = useNavigate();
  const entries = useHistoryStore((state) => state.entries);
  const loadRequest = useRequestStore((state) => state.loadRequest);

  const recent = entries.slice(0, 5);

  function handleOpenRequest(entry: (typeof entries)[0]) {
    loadRequest(entry.request, `${entry.request.method} ${entry.request.url.slice(0, 24)}`);
    navigate("/request");
  }

  return (
    <div className="rounded-xl border border-border bg-background p-4 shadow-2xs space-y-3 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between pb-2 border-b border-border">
          <div className="flex items-center gap-2">
            <History className="size-4 text-primary" />
            <h3 className="text-xs font-bold text-foreground">
              Recent Executions
            </h3>
          </div>
          <Link
            to="/history"
            className="flex items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-foreground"
          >
            <span>View All</span>
            <ArrowRight className="size-3" />
          </Link>
        </div>

        {recent.length === 0 ? (
          <div className="py-8 text-center text-xs text-muted-foreground">
            No requests executed yet. Send a request to see live history logs here.
          </div>
        ) : (
          <div className="divide-y divide-border/60">
            {recent.map((item) => {
              const methodColor = METHOD_COLORS[item.request.method] || {
                bg: "bg-muted",
                text: "text-foreground",
              };
              const isSuccess = item.status >= 200 && item.status < 400;

              return (
                <div
                  key={item.id}
                  onClick={() => handleOpenRequest(item)}
                  className="group flex items-center justify-between py-2 px-1 hover:bg-muted/30 rounded cursor-pointer transition-colors text-xs"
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
                    <button
                      type="button"
                      title="Load in Request Builder"
                      className="rounded p-1 text-muted-foreground opacity-0 group-hover:opacity-100 hover:text-foreground hover:bg-muted"
                    >
                      <Play className="size-3 fill-current" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="pt-2 border-t border-border">
        <Link
          to="/request"
          className="flex items-center justify-center gap-1 rounded-lg bg-muted/60 hover:bg-muted py-2 text-xs font-semibold text-foreground transition-colors"
        >
          <span>Open Request Builder</span>
          <ArrowRight className="size-3" />
        </Link>
      </div>
    </div>
  );
}
