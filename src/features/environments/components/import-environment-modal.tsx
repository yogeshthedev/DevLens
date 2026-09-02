import { useState } from "react";
import { Upload, X, AlertCircle, CheckCircle2, FileJson } from "lucide-react";
import { useEnvironmentsStore } from "../store/environments-store";

type ImportEnvironmentModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

export function ImportEnvironmentModal({
  isOpen,
  onClose,
}: ImportEnvironmentModalProps) {
  const [jsonText, setJsonText] = useState("");
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const importEnvironmentJson = useEnvironmentsStore(
    (state) => state.importEnvironmentJson,
  );

  if (!isOpen) return null;

  function handleImport() {
    if (!jsonText.trim()) {
      setStatusMessage({ type: "error", text: "Please provide JSON content." });
      return;
    }

    const res = importEnvironmentJson(jsonText);
    if (res.success) {
      setStatusMessage({ type: "success", text: res.message });
      setTimeout(() => {
        setJsonText("");
        setStatusMessage(null);
        onClose();
      }, 900);
    } else {
      setStatusMessage({ type: "error", text: res.message });
    }
  }

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const content = evt.target?.result as string;
      if (content) {
        setJsonText(content);
        setStatusMessage(null);
      }
    };
    reader.readAsText(file);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close modal"
        onClick={onClose}
        className="fixed inset-0 bg-black/50 backdrop-blur-xs"
      />

      <div className="relative z-10 w-full max-w-lg rounded-xl border border-border bg-background shadow-2xl overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-2">
            <Upload className="size-5 text-primary" />
            <h2 className="text-base font-semibold">Import Environments</h2>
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

        <div className="p-5 space-y-4">
          {statusMessage && (
            <div
              className={`flex items-center gap-2 rounded-lg p-3 text-xs ${
                statusMessage.type === "success"
                  ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20"
                  : "bg-red-500/10 text-red-600 border border-red-500/20"
              }`}
            >
              {statusMessage.type === "success" ? (
                <CheckCircle2 className="size-4 shrink-0" />
              ) : (
                <AlertCircle className="size-4 shrink-0" />
              )}
              <span>{statusMessage.text}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1.5">
              Upload JSON File (Postman Environment or DevLens format)
            </label>
            <label className="flex flex-col items-center justify-center border-2 border-dashed border-border rounded-lg p-4 cursor-pointer hover:bg-muted/40 transition-colors">
              <FileJson className="size-6 text-muted-foreground mb-1" />
              <span className="text-xs font-medium text-foreground">
                Click to browse file
              </span>
              <span className="text-[11px] text-muted-foreground">
                Supports .json files
              </span>
              <input
                type="file"
                accept=".json,application/json"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>

          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-border"></div>
            <span className="flex-shrink mx-3 text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">
              Or Paste JSON
            </span>
            <div className="flex-grow border-t border-border"></div>
          </div>

          <div>
            <textarea
              value={jsonText}
              onChange={(e) => {
                setJsonText(e.target.value);
                setStatusMessage(null);
              }}
              placeholder='{ "name": "Staging", "values": [{ "key": "baseUrl", "value": "https://..." }] }'
              rows={6}
              className="w-full rounded-md border border-border bg-background p-3 font-mono text-xs outline-none focus:border-primary"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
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
              disabled={!jsonText.trim()}
              className="rounded-md bg-foreground px-4 py-2 text-xs font-semibold text-background hover:opacity-90 disabled:opacity-50 transition-opacity"
            >
              Import Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
