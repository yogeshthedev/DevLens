import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Play, Sparkles, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { useRequestStore } from "../../request-builder/store/request-store";
import { executeRequest } from "../../request-builder/services/request-executor";
import { formatDuration } from "../../request-builder/utils/formatters";

export function DashboardQuickPing() {
  const navigate = useNavigate();
  const [url, setUrl] = useState("");
  const [method, setMethod] = useState<"GET" | "POST">("GET");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    status: number;
    duration: number;
    bodySummary: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadRequest = useRequestStore((state) => state.loadRequest);

  async function handleQuickTest(e: React.FormEvent) {
    e.preventDefault();
    if (!url.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await executeRequest({
        method,
        url: url.trim(),
        params: [],
        headers: [],
        body: { type: "none" },
        auth: { type: "none" },
      });

      setResult({
        status: res.status,
        duration: res.duration,
        bodySummary: res.body.slice(0, 180) + (res.body.length > 180 ? "..." : ""),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setLoading(false);
    }
  }

  function handleOpenInBuilder() {
    loadRequest({ method, url });
    navigate("/request");
  }

  return (
    <div className="rounded-xl border border-border bg-background p-4 sm:p-5 shadow-2xs space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="size-4 text-amber-500" />
          <h3 className="text-xs font-bold text-foreground">
            Quick Endpoint Scratchpad
          </h3>
        </div>
        <span className="text-[11px] text-muted-foreground hidden sm:inline">
          Fast ping & response check
        </span>
      </div>

      <form onSubmit={handleQuickTest} className="flex flex-col sm:flex-row items-stretch gap-2">
        <select
          value={method}
          onChange={(e) => setMethod(e.target.value as "GET" | "POST")}
          className="rounded-lg border border-border bg-background px-3 py-2 text-xs font-mono font-bold text-foreground outline-none cursor-pointer sm:w-24"
        >
          <option value="GET">GET</option>
          <option value="POST">POST</option>
        </select>

        <input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://api.example.com/endpoint"
          className="flex-1 rounded-lg border border-border bg-background px-3.5 py-2 font-mono text-xs text-foreground outline-none focus:border-primary"
        />

        <button
          type="submit"
          disabled={loading}
          className="flex items-center justify-center gap-1.5 rounded-lg bg-foreground px-5 py-2 text-xs font-semibold text-background hover:opacity-90 disabled:opacity-50 transition-opacity shrink-0"
        >
          {loading ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <Play className="size-3.5 fill-current" />
          )}
          <span>{loading ? "Testing..." : "Quick Test"}</span>
        </button>
      </form>

      {/* Response Preview */}
      {result && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-lg bg-muted/40 border border-border p-3 text-xs">
          <div className="flex items-center gap-2.5 min-w-0">
            <CheckCircle2 className="size-4 text-emerald-500 shrink-0" />
            <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
              {result.status} OK
            </span>
            <span className="font-mono text-muted-foreground text-[11px]">
              ({formatDuration(result.duration)})
            </span>
            <span className="font-mono text-muted-foreground truncate text-[11px] max-w-sm hidden md:inline">
              {result.bodySummary}
            </span>
          </div>

          <button
            type="button"
            onClick={handleOpenInBuilder}
            className="text-[11px] font-semibold text-primary hover:underline self-end sm:self-auto shrink-0"
          >
            Open in Full Builder →
          </button>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-lg bg-rose-500/10 border border-rose-500/20 p-3 text-xs text-rose-600 dark:text-rose-400">
          <AlertCircle className="size-4 shrink-0" />
          <span className="font-mono">{error}</span>
        </div>
      )}
    </div>
  );
}
