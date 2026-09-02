import { useNavigate } from "react-router-dom";
import {
  Check,
  Download,
  ExternalLink,
  Folder,
  Play,
  Terminal,
} from "lucide-react";
import { useState } from "react";
import type { Collection, SavedRequest } from "../types";
import { METHOD_COLORS } from "../../request-builder/constants";
import { generateCodeSnippet } from "../../request-builder/utils/code-generator";
import { useRequestStore } from "../../request-builder/store/request-store";

type CollectionDetailProps = {
  collection: Collection | null;
  selectedRequest: SavedRequest | null;
  onOpenCreateFolder: (collectionId: string) => void;
  onExportCollection: (collectionId: string) => void;
};

export function CollectionDetail({
  collection,
  selectedRequest,
  onOpenCreateFolder,
  onExportCollection,
}: CollectionDetailProps) {
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const loadRequest = useRequestStore((state) => state.loadRequest);
  const sendRequest = useRequestStore((state) => state.sendRequest);

  if (!collection) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-8 text-center border rounded-xl border-dashed border-border">
        <Folder className="size-10 text-muted-foreground opacity-40 mb-3" />
        <h3 className="text-sm font-semibold text-foreground">No collection selected</h3>
        <p className="text-xs text-muted-foreground mt-1 max-w-xs">
          Select or create a collection on the left sidebar to view and organize saved requests.
        </p>
      </div>
    );
  }

  function handleOpenInBuilder(req: SavedRequest, autoRun = false) {
    loadRequest(req.request, req.name);
    navigate("/request");
    if (autoRun) {
      setTimeout(() => {
        sendRequest();
      }, 100);
    }
  }

  async function handleCopyCurl(req: SavedRequest) {
    const curl = generateCodeSnippet(req.request, "curl");
    try {
      await navigator.clipboard.writeText(curl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  }

  // View: Saved Request Inspector
  if (selectedRequest) {
    const method = selectedRequest.request.method || "GET";
    const methodStyle = METHOD_COLORS[method] || {
      text: "text-foreground",
      bg: "bg-muted",
      border: "border-border",
    };

    return (
      <div className="rounded-xl border border-border bg-background p-5 space-y-5 shadow-2xs">
        {/* Request Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-4">
          <div className="space-y-1 min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span
                className={[
                  "rounded-md border px-2 py-0.5 font-mono text-xs font-bold",
                  methodStyle.bg,
                  methodStyle.text,
                  methodStyle.border,
                ].join(" ")}
              >
                {method}
              </span>
              <h2 className="text-base font-bold text-foreground truncate">
                {selectedRequest.name}
              </h2>
            </div>
            <p className="font-mono text-xs text-muted-foreground truncate select-all">
              {selectedRequest.request.url || "(No URL configured)"}
            </p>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleCopyCurl(selectedRequest)}
              className="flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            >
              {copied ? <Check className="size-3.5 text-emerald-500" /> : <Terminal className="size-3.5" />}
              <span>{copied ? "Copied" : "Copy cURL"}</span>
            </button>

            <button
              type="button"
              onClick={() => handleOpenInBuilder(selectedRequest, false)}
              className="flex items-center gap-1.5 rounded-lg bg-foreground px-3.5 py-1.5 text-xs font-semibold text-background hover:opacity-90 transition-opacity"
            >
              <ExternalLink className="size-3.5" />
              <span>Open in Builder</span>
            </button>

            <button
              type="button"
              onClick={() => handleOpenInBuilder(selectedRequest, true)}
              className="flex items-center gap-1.5 rounded-lg border border-primary/30 bg-primary/10 px-3.5 py-1.5 text-xs font-semibold text-primary hover:bg-primary/20 transition-colors"
            >
              <Play className="size-3.5 fill-current" />
              <span>Run</span>
            </button>
          </div>
        </div>

        {/* Request Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {/* Query Params */}
          <div className="rounded-lg border border-border p-3.5 space-y-2">
            <h4 className="font-semibold text-muted-foreground uppercase text-[11px] tracking-wider">
              Query Parameters ({selectedRequest.request.params.filter((p) => p.enabled).length})
            </h4>
            {selectedRequest.request.params.length === 0 ? (
              <p className="text-muted-foreground/60 italic text-[11px]">No query parameters.</p>
            ) : (
              <div className="divide-y divide-border font-mono text-[11px]">
                {selectedRequest.request.params.map((p) => (
                  <div key={p.id} className="py-1 flex justify-between gap-2">
                    <span className="font-semibold">{p.key}:</span>
                    <span className="text-muted-foreground truncate">{p.value}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Headers */}
          <div className="rounded-lg border border-border p-3.5 space-y-2">
            <h4 className="font-semibold text-muted-foreground uppercase text-[11px] tracking-wider">
              Headers ({selectedRequest.request.headers.filter((h) => h.enabled).length})
            </h4>
            {selectedRequest.request.headers.length === 0 ? (
              <p className="text-muted-foreground/60 italic text-[11px]">No custom headers.</p>
            ) : (
              <div className="divide-y divide-border font-mono text-[11px]">
                {selectedRequest.request.headers.map((h) => (
                  <div key={h.id} className="py-1 flex justify-between gap-2">
                    <span className="font-semibold">{h.key}:</span>
                    <span className="text-muted-foreground truncate">{h.value}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Body Preview */}
        {selectedRequest.request.body.type !== "none" && (
          <div className="rounded-lg border border-border p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-muted-foreground uppercase text-[11px] tracking-wider">
                Body ({selectedRequest.request.body.type})
              </h4>
            </div>
            <pre className="p-3 rounded bg-muted/30 font-mono text-xs overflow-x-auto max-h-48 text-foreground">
              {selectedRequest.request.body.type === "json" ||
              selectedRequest.request.body.type === "text" ||
              selectedRequest.request.body.type === "xml"
                ? selectedRequest.request.body.content
                : JSON.stringify(selectedRequest.request.body, null, 2)}
            </pre>
          </div>
        )}
      </div>
    );
  }

  // View: Collection Overview
  const totalRequests =
    collection.requests.length +
    collection.folders.reduce((acc, f) => acc + f.requests.length, 0);

  return (
    <div className="rounded-xl border border-border bg-background p-6 space-y-6 shadow-2xs">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Folder className="size-5 text-primary" />
            <h2 className="text-lg font-bold text-foreground">{collection.name}</h2>
          </div>
          {collection.description && (
            <p className="text-xs text-muted-foreground">{collection.description}</p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenCreateFolder(collection.id)}
            className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <Folder className="size-3.5" />
            <span>New Folder</span>
          </button>

          <button
            type="button"
            onClick={() => onExportCollection(collection.id)}
            className="flex items-center gap-1.5 rounded-lg bg-foreground px-3.5 py-1.5 text-xs font-semibold text-background hover:opacity-90 transition-opacity"
          >
            <Download className="size-3.5" />
            <span>Export Collection</span>
          </button>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div className="rounded-lg border border-border bg-muted/20 p-3">
          <span className="text-[11px] font-semibold text-muted-foreground uppercase">Total Requests</span>
          <p className="text-xl font-bold font-mono text-foreground mt-1">{totalRequests}</p>
        </div>

        <div className="rounded-lg border border-border bg-muted/20 p-3">
          <span className="text-[11px] font-semibold text-muted-foreground uppercase">Folders</span>
          <p className="text-xl font-bold font-mono text-foreground mt-1">{collection.folders.length}</p>
        </div>

        <div className="rounded-lg border border-border bg-muted/20 p-3 col-span-2 sm:col-span-1">
          <span className="text-[11px] font-semibold text-muted-foreground uppercase">Created</span>
          <p className="text-xs font-medium text-foreground mt-2">
            {new Date(collection.createdAt).toLocaleDateString()}
          </p>
        </div>
      </div>

      {/* Folders Summary */}
      {collection.folders.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Folders in this Collection
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {collection.folders.map((f) => (
              <div
                key={f.id}
                className="flex items-center justify-between rounded-lg border border-border p-3 hover:bg-muted/20 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Folder className="size-4 text-amber-500" />
                  <span className="text-xs font-semibold text-foreground">{f.name}</span>
                </div>
                <span className="text-[11px] text-muted-foreground font-mono">
                  {f.requests.length} requests
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
