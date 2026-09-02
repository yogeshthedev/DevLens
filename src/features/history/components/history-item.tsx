import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, Clock, Copy, ExternalLink, HardDrive, Star, Trash2 } from "lucide-react";
import type { HistoryEntry } from "../types";
import { METHOD_COLORS } from "../../request-builder/constants";
import { formatBytes, formatDuration, getStatusBadge } from "../../request-builder/utils/formatters";
import { generateCodeSnippet } from "../../request-builder/utils/code-generator";
import { useRequestStore } from "../../request-builder/store/request-store";

type HistoryItemProps = {
  entry: HistoryEntry;
  onDelete: (id: string) => void;
  onToggleStar: (id: string) => void;
};

function formatRelativeTime(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const seconds = Math.floor(diff / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function HistoryItem({ entry, onDelete, onToggleStar }: HistoryItemProps) {
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const loadRequest = useRequestStore((state) => state.loadRequest);
  const setExecution = useRequestStore((state) => state.setExecution);

  const method = entry.request.method || "GET";
  const methodStyle = METHOD_COLORS[method] || {
    text: "text-foreground",
    bg: "bg-muted",
    border: "border-border",
  };

  const statusBadge = entry.status > 0 ? getStatusBadge(entry.status) : {
    bg: "bg-rose-500/10",
    text: "text-rose-600 dark:text-rose-400",
    border: "border-rose-500/30",
    category: "Error",
  };

  function handleOpenInBuilder() {
    loadRequest(entry.request);
    if (entry.response) {
      setExecution({
        status: "success",
        response: entry.response,
        error: null,
      });
    } else if (entry.error) {
      setExecution({
        status: "error",
        response: null,
        error: entry.error,
      });
    }
    navigate("/request");
  }

  async function handleCopyCurl() {
    const curl = generateCodeSnippet(entry.request, "curl");
    try {
      await navigator.clipboard.writeText(curl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  }

  return (
    <div className="group relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 rounded-lg border border-border bg-background p-3.5 hover:border-primary/40 hover:shadow-xs transition-all">
      {/* Left info */}
      <div className="flex items-center gap-3 min-w-0 flex-1">
        {/* Star Button */}
        <button
          type="button"
          onClick={() => onToggleStar(entry.id)}
          aria-label={entry.isStarred ? "Unstar request" : "Star request"}
          className="text-muted-foreground hover:text-amber-500 transition-colors p-1"
        >
          <Star
            className={`size-4 ${
              entry.isStarred
                ? "fill-amber-500 text-amber-500"
                : "text-muted-foreground/40 hover:text-muted-foreground"
            }`}
          />
        </button>

        {/* Method Badge */}
        <span
          className={[
            "rounded-md border px-2 py-0.5 font-mono text-[11px] font-bold shrink-0",
            methodStyle.bg,
            methodStyle.text,
            methodStyle.border,
          ].join(" ")}
        >
          {method}
        </span>

        {/* URL and error info */}
        <div className="min-w-0 flex-1">
          <p className="font-mono text-xs font-medium text-foreground truncate select-all">
            {entry.request.url || "(No URL)"}
          </p>
          {entry.error && (
            <p className="text-[11px] text-destructive truncate mt-0.5">
              Error: {entry.error}
            </p>
          )}
        </div>
      </div>

      {/* Right meta & actions */}
      <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
        {/* Status Badge */}
        <div
          className={[
            "rounded px-2 py-0.5 font-mono text-[11px] font-semibold border",
            statusBadge.bg,
            statusBadge.text,
            statusBadge.border,
          ].join(" ")}
        >
          {entry.status > 0 ? `${entry.status} ${entry.response?.statusText || ""}` : "FAILED"}
        </div>

        {/* Duration & Size */}
        {entry.duration > 0 && (
          <div className="hidden md:flex items-center gap-1 text-[11px] text-muted-foreground font-mono">
            <Clock className="size-3" />
            <span>{formatDuration(entry.duration)}</span>
          </div>
        )}

        {entry.size > 0 && (
          <div className="hidden lg:flex items-center gap-1 text-[11px] text-muted-foreground font-mono">
            <HardDrive className="size-3" />
            <span>{formatBytes(entry.size)}</span>
          </div>
        )}

        {/* Time */}
        <span className="text-[11px] text-muted-foreground shrink-0">
          {formatRelativeTime(entry.timestamp)}
        </span>

        {/* Action buttons */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleCopyCurl}
            title="Copy as cURL"
            className="rounded-md border border-border p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            {copied ? (
              <Check className="size-3.5 text-emerald-500" />
            ) : (
              <Copy className="size-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={handleOpenInBuilder}
            title="Open in Request Builder"
            className="flex items-center gap-1 rounded-md bg-foreground px-2.5 py-1.5 text-xs font-medium text-background hover:opacity-90 transition-opacity"
          >
            <ExternalLink className="size-3" />
            <span>Open</span>
          </button>

          <button
            type="button"
            onClick={() => onDelete(entry.id)}
            title="Delete from History"
            aria-label="Delete history entry"
            className="rounded-md p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
          >
            <Trash2 className="size-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
