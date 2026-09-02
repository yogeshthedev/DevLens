import { useState, useEffect } from "react";
import { Bookmark, Code2, Play, RotateCcw, Terminal, X, Loader2, Variable } from "lucide-react";
import { useRequestStore } from "../store/request-store";
import { HTTP_METHODS, METHOD_COLORS } from "../constants";
import { ImportCurlModal } from "./import-curl-modal";
import { CodeSnippetsModal } from "./code-snippets-modal";
import { SaveRequestModal } from "./save-request-modal";
import { useEnvironmentsStore } from "../../environments/store/environments-store";
import {
  extractVariableNames,
  interpolateVariables,
} from "../../environments/utils/variable-replacer";

export function RequestHeader() {
  const method = useRequestStore((state) => state.request.method);
  const url = useRequestStore((state) => state.request.url);
  const setMethod = useRequestStore((state) => state.setMethod);
  const setUrl = useRequestStore((state) => state.setUrl);
  const sendRequest = useRequestStore((state) => state.sendRequest);
  const resetRequest = useRequestStore((state) => state.resetRequest);
  const execution = useRequestStore((state) => state.execution);

  const [isCurlModalOpen, setIsCurlModalOpen] = useState(false);
  const [isCodeModalOpen, setIsCodeModalOpen] = useState(false);
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);

  const getActiveVariables = useEnvironmentsStore((state) => state.getActiveVariables);
  const activeVars = getActiveVariables();
  const urlVariables = extractVariableNames(url);
  const resolvedUrl = interpolateVariables(url, activeVars);

  const methodColor = METHOD_COLORS[method] || {
    text: "text-foreground",
    bg: "bg-muted",
    border: "border-border",
  };

  const isLoading = execution.status === "loading";

  // Ctrl+Enter to execute request, Ctrl+S to save
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
        event.preventDefault();
        if (!isLoading) {
          sendRequest();
        }
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        setIsSaveModalOpen(true);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [sendRequest, isLoading]);

  return (
    <>
      <div className="space-y-3">
        {/* Top actions bar */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              HTTP Request Builder
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIsSaveModalOpen(true)}
              className="flex items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            >
              <Bookmark className="size-3.5 text-primary" />
              <span>Save Request</span>
            </button>

            <button
              type="button"
              onClick={() => setIsCurlModalOpen(true)}
              className="flex items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            >
              <Terminal className="size-3.5" />
              <span>Import cURL</span>
            </button>

            <button
              type="button"
              onClick={() => setIsCodeModalOpen(true)}
              className="flex items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            >
              <Code2 className="size-3.5" />
              <span>Code Snippet</span>
            </button>

            <button
              type="button"
              onClick={resetRequest}
              aria-label="Reset request"
              title="Reset Request"
              className="rounded-md border border-border p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            >
              <RotateCcw className="size-3.5" />
            </button>
          </div>
        </div>

        {/* Main URL bar and Send button */}
        <div className="flex flex-col sm:flex-row items-stretch gap-2">
          {/* Method Select */}
          <div className="relative shrink-0">
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value as typeof method)}
              className={[
                "h-10 w-full sm:w-28 rounded-lg border font-mono text-xs font-bold uppercase outline-none px-3 cursor-pointer transition-colors",
                methodColor.bg,
                methodColor.text,
                methodColor.border,
              ].join(" ")}
            >
              {HTTP_METHODS.map((m) => (
                <option key={m} value={m} className="bg-background text-foreground font-sans font-medium">
                  {m}
                </option>
              ))}
            </select>
          </div>

          {/* URL Input */}
          <div className="relative flex-1 flex items-center min-w-0">
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://api.example.com/v1/endpoint"
              className="h-10 w-full rounded-lg border border-border bg-background px-3.5 pr-8 font-mono text-xs text-foreground placeholder:text-muted-foreground outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
            />
            {url && (
              <button
                type="button"
                onClick={() => setUrl("")}
                aria-label="Clear URL"
                className="absolute right-2.5 p-0.5 text-muted-foreground hover:text-foreground rounded"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          {/* Send Button */}
          <button
            type="button"
            onClick={sendRequest}
            disabled={isLoading}
            className="flex h-10 items-center justify-center gap-2 rounded-lg bg-foreground px-6 text-xs font-semibold text-background hover:opacity-90 disabled:opacity-50 transition-all shrink-0 shadow-xs"
          >
            {isLoading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Sending...</span>
              </>
            ) : (
              <>
                <Play className="size-3.5 fill-current" />
                <span>Send</span>
                <span className="hidden md:inline-block text-[10px] opacity-60 font-mono font-normal">
                  (Ctrl+↵)
                </span>
              </>
            )}
          </button>
        </div>

        {/* Resolved URL preview for environment variables */}
        {urlVariables.length > 0 && (
          <div className="flex items-center gap-2 rounded-md bg-muted/40 px-3 py-1.5 text-[11px] font-mono text-muted-foreground border border-border">
            <Variable className="size-3.5 text-primary shrink-0" />
            <span className="font-semibold text-foreground shrink-0">Resolved:</span>
            <span className="truncate text-foreground/80">{resolvedUrl}</span>
            <span className="ml-auto text-[10px] bg-primary/10 text-primary px-1.5 py-0.2 rounded shrink-0">
              {urlVariables.length} variable{urlVariables.length > 1 ? "s" : ""}
            </span>
          </div>
        )}
      </div>

      <SaveRequestModal
        isOpen={isSaveModalOpen}
        onClose={() => setIsSaveModalOpen(false)}
      />

      <ImportCurlModal
        isOpen={isCurlModalOpen}
        onClose={() => setIsCurlModalOpen(false)}
      />

      <CodeSnippetsModal
        isOpen={isCodeModalOpen}
        onClose={() => setIsCodeModalOpen(false)}
      />
    </>
  );
}
