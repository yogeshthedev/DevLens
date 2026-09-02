import { useState } from "react";
import { Terminal, X, AlertCircle } from "lucide-react";
import { parseCurlCommand } from "../utils/curl-parser";
import { useRequestStore } from "../store/request-store";

type ImportCurlModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

const EXAMPLES = [
  {
    label: "GET Request",
    curl: `curl -X GET "https://jsonplaceholder.typicode.com/posts/1"`,
  },
  {
    label: "POST JSON",
    curl: `curl -X POST "https://jsonplaceholder.typicode.com/posts" \\
  -H "Content-Type: application/json" \\
  -d '{"title": "DevLens", "body": "Modern API Workspace", "userId": 1}'`,
  },
  {
    label: "Bearer Token Auth",
    curl: `curl -X GET "https://api.github.com/user" \\
  -H "Authorization: Bearer ghp_sampletoken12345" \\
  -H "User-Agent: DevLens"`,
  },
];

export function ImportCurlModal({ isOpen, onClose }: ImportCurlModalProps) {
  const [curlText, setCurlText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const loadRequest = useRequestStore((state) => state.loadRequest);

  if (!isOpen) return null;

  function handleImport() {
    setError(null);
    if (!curlText.trim()) {
      setError("Please paste a cURL command.");
      return;
    }

    try {
      const parsed = parseCurlCommand(curlText);
      if (!parsed || !parsed.url) {
        setError("Could not parse a valid URL from the cURL command.");
        return;
      }

      loadRequest(parsed);
      setCurlText("");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to parse cURL command.");
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close modal"
        onClick={onClose}
        className="fixed inset-0 bg-black/50 backdrop-blur-xs"
      />

      {/* Modal Card */}
      <div className="relative z-10 w-full max-w-2xl rounded-xl border border-border bg-background shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-2">
            <Terminal className="size-5 text-primary" />
            <h2 className="text-base font-semibold">Import from cURL</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4 overflow-y-auto">
          <div>
            <label htmlFor="curl-input" className="block text-xs font-medium text-muted-foreground mb-1.5">
              Paste your cURL command here:
            </label>
            <textarea
              id="curl-input"
              value={curlText}
              onChange={(e) => {
                setCurlText(e.target.value);
                if (error) setError(null);
              }}
              placeholder={`curl -X POST "https://api.example.com/items" \\\n  -H "Authorization: Bearer token123" \\\n  -d '{"key": "value"}'`}
              rows={6}
              className="w-full rounded-md border border-border bg-muted/30 p-3 font-mono text-xs outline-none focus:border-primary/60 focus:ring-1 focus:ring-primary/60"
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
              <AlertCircle className="size-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Quick Examples */}
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-2">Or load an example:</p>
            <div className="flex flex-wrap gap-2">
              {EXAMPLES.map((ex) => (
                <button
                  key={ex.label}
                  type="button"
                  onClick={() => {
                    setCurlText(ex.curl);
                    if (error) setError(null);
                  }}
                  className="rounded border border-border bg-muted/40 px-2.5 py-1 text-xs text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  {ex.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-border bg-muted/10 px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-border px-4 py-2 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleImport}
            className="rounded-md bg-foreground px-4 py-2 text-xs font-medium text-background hover:opacity-90 transition-opacity"
          >
            Import Request
          </button>
        </div>
      </div>
    </div>
  );
}
