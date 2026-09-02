import { useState } from "react";
import {
  AlertCircle,
  Check,
  Clock,
  Copy,
  Download,
  HardDrive,
  Loader2,
  Search,
  Trash2,
  Zap,
} from "lucide-react";
import { useRequestStore } from "../store/request-store";
import { formatBytes, formatDuration, formatJson, getStatusBadge } from "../utils/formatters";

type ResponseTab = "pretty" | "raw" | "preview" | "headers";

export function ResponsePanel() {
  const [activeTab, setActiveTab] = useState<ResponseTab>("pretty");
  const [headerSearch, setHeaderSearch] = useState("");
  const [copied, setCopied] = useState(false);

  const execution = useRequestStore((state) => state.execution);
  const clearResponse = useRequestStore((state) => state.clearResponse);

  async function handleCopy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  }

  function handleDownload(body: string, isJson: boolean) {
    const blob = new Blob([body], {
      type: isJson ? "application/json" : "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = isJson ? "response.json" : "response.txt";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  if (execution.status === "idle") {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-muted/60 text-muted-foreground mb-3">
          <Zap className="size-6 opacity-60" />
        </div>
        <h3 className="text-sm font-semibold text-foreground">No response yet</h3>
        <p className="mt-1 text-xs text-muted-foreground max-w-sm">
          Enter an endpoint URL above and click <span className="font-semibold text-foreground">Send</span> or press{" "}
          <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px]">Ctrl+Enter</kbd> to inspect the response.
        </p>
      </div>
    );
  }

  if (execution.status === "loading") {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
        <Loader2 className="size-8 animate-spin text-primary mb-3" />
        <p className="text-sm font-medium text-foreground">Sending request...</p>
        <p className="text-xs text-muted-foreground mt-1">Waiting for server response</p>
      </div>
    );
  }

  if (execution.status === "error") {
    return (
      <div className="p-6">
        <div className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/10 p-4">
          <AlertCircle className="size-5 text-destructive shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="text-sm font-semibold text-destructive">Request Failed</h4>
            <p className="text-xs text-muted-foreground">{execution.error}</p>
            <p className="text-[11px] text-muted-foreground/80 mt-2">
              Tip: If you're requesting a local server or 3rd-party API, verify the server is running and CORS headers allow browser requests.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const response = execution.response;
  const statusBadge = getStatusBadge(response.status);
  const isJson = Boolean(
    response.contentType?.includes("json") ||
      (() => {
        try {
          JSON.parse(response.body);
          return true;
        } catch {
          return false;
        }
      })(),
  );

  const formattedResult = isJson ? formatJson(response.body) : { formatted: response.body, isValid: false };
  const prettyBody = formattedResult.formatted || response.body;

  const headerKeys = Object.keys(response.headers);
  const filteredHeaders = headerSearch.trim()
    ? Object.entries(response.headers).filter(
        ([k, v]) =>
          k.toLowerCase().includes(headerSearch.toLowerCase()) ||
          v.toLowerCase().includes(headerSearch.toLowerCase()),
      )
    : Object.entries(response.headers);

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Response Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-muted/20 px-4 py-2.5">
        <div className="flex items-center gap-3">
          {/* Status Badge */}
          <div
            className={[
              "flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-mono font-bold",
              statusBadge.bg,
              statusBadge.text,
              statusBadge.border,
            ].join(" ")}
          >
            <span>{response.status}</span>
            <span>{response.statusText}</span>
          </div>

          {/* Latency */}
          <div className="flex items-center gap-1 text-xs text-muted-foreground font-mono">
            <Clock className="size-3" />
            <span>{formatDuration(response.duration)}</span>
          </div>

          {/* Size */}
          <div className="flex items-center gap-1 text-xs text-muted-foreground font-mono">
            <HardDrive className="size-3" />
            <span>{formatBytes(response.size)}</span>
          </div>
        </div>

        {/* Top actions */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleCopy(activeTab === "raw" ? response.body : prettyBody)}
            className="flex items-center gap-1 rounded-md border border-border bg-background px-2.5 py-1 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            {copied ? (
              <>
                <Check className="size-3 text-emerald-500" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="size-3" />
                <span>Copy Body</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => handleDownload(response.body, isJson)}
            className="flex items-center gap-1 rounded-md border border-border bg-background px-2.5 py-1 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <Download className="size-3" />
            <span>Download</span>
          </button>

          <button
            type="button"
            onClick={clearResponse}
            aria-label="Clear response"
            title="Clear Response"
            className="rounded-md border border-border bg-background p-1 text-muted-foreground hover:text-destructive hover:bg-muted transition-colors"
          >
            <Trash2 className="size-3.5" />
          </button>
        </div>
      </div>

      {/* Response Navigation Sub-tabs */}
      <div className="flex items-center justify-between border-b border-border px-4">
        <div className="flex">
          {[
            { id: "pretty", label: "Pretty" },
            { id: "raw", label: "Raw" },
            { id: "preview", label: "Preview" },
            {
              id: "headers",
              label: `Headers (${headerKeys.length})`,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as ResponseTab)}
              className={[
                "px-3 py-2 text-xs font-medium border-b-2 transition-colors",
                activeTab === tab.id
                  ? "border-foreground text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground",
              ].join(" ")}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Panels */}
      <div className="flex-1 overflow-auto min-h-[220px] max-h-[500px]">
        {/* Pretty Tab */}
        {activeTab === "pretty" && (
          <div className="p-4">
            <pre className="font-mono text-xs text-foreground leading-relaxed whitespace-pre-wrap break-all select-text">
              <code>{prettyBody}</code>
            </pre>
          </div>
        )}

        {/* Raw Tab */}
        {activeTab === "raw" && (
          <div className="p-4">
            <pre className="font-mono text-xs text-foreground leading-relaxed whitespace-pre-wrap break-all select-text">
              <code>{response.body}</code>
            </pre>
          </div>
        )}

        {/* Preview Tab */}
        {activeTab === "preview" && (
          <div className="p-4">
            {response.contentType?.includes("html") ? (
              <iframe
                srcDoc={response.body}
                title="Response Preview"
                sandbox="allow-same-origin"
                className="w-full h-80 rounded border border-border bg-white"
              />
            ) : (
              <div className="rounded-lg border border-border bg-muted/20 p-4">
                <p className="text-xs text-muted-foreground font-mono">
                  {response.body || "No preview available"}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Headers Tab */}
        {activeTab === "headers" && (
          <div className="p-4 space-y-3">
            <div className="relative max-w-sm">
              <Search className="absolute left-2.5 top-2.5 size-3.5 text-muted-foreground" />
              <input
                type="text"
                value={headerSearch}
                onChange={(e) => setHeaderSearch(e.target.value)}
                placeholder="Search response headers..."
                className="w-full rounded-md border border-border bg-background py-1.5 pl-8 pr-3 text-xs outline-none focus:border-primary"
              />
            </div>

            <div className="rounded-lg border border-border overflow-hidden">
              <table className="w-full text-left text-xs font-mono">
                <thead className="border-b border-border bg-muted/40 text-[11px] font-sans font-semibold text-muted-foreground">
                  <tr>
                    <th className="py-2 px-3 w-1/3">HEADER</th>
                    <th className="py-2 px-3">VALUE</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredHeaders.length === 0 ? (
                    <tr>
                      <td colSpan={2} className="py-4 text-center text-muted-foreground">
                        No headers found.
                      </td>
                    </tr>
                  ) : (
                    filteredHeaders.map(([key, value]) => (
                      <tr key={key} className="hover:bg-muted/30 transition-colors">
                        <td className="py-2 px-3 font-semibold text-foreground select-all">{key}</td>
                        <td className="py-2 px-3 text-muted-foreground break-all select-all">{value}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
