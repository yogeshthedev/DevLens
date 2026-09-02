import { useState } from "react";
import { AlertCircle, CheckCircle2, FileUp, Upload, X } from "lucide-react";
import { useCollectionsStore } from "../store/collections-store";

type ImportCollectionModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

export function ImportCollectionModal({ isOpen, onClose }: ImportCollectionModalProps) {
  const [jsonText, setJsonText] = useState("");
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(
    null,
  );
  const importCollectionJson = useCollectionsStore((state) => state.importCollectionJson);

  if (!isOpen) return null;

  function handleImport() {
    setFeedback(null);
    if (!jsonText.trim()) {
      setFeedback({ type: "error", message: "Please paste a JSON collection or upload a file." });
      return;
    }

    const result = importCollectionJson(jsonText);
    if (result.success) {
      setFeedback({ type: "success", message: result.message });
      setTimeout(() => {
        setJsonText("");
        setFeedback(null);
        onClose();
      }, 1200);
    } else {
      setFeedback({ type: "error", message: result.message });
    }
  }

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        setJsonText(content);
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

      <div className="relative z-10 w-full max-w-xl rounded-xl border border-border bg-background shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-2">
            <Upload className="size-5 text-primary" />
            <h2 className="text-base font-semibold">Import Collection</h2>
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

        <div className="p-5 space-y-4 overflow-y-auto">
          <p className="text-xs text-muted-foreground">
            Supports <strong className="text-foreground">Postman Collection v2.1</strong> and{" "}
            <strong className="text-foreground">DevLens JSON</strong> export files.
          </p>

          {/* File Upload Zone */}
          <label className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border p-6 hover:border-primary/60 hover:bg-muted/30 cursor-pointer transition-all">
            <FileUp className="size-8 text-muted-foreground mb-2" />
            <span className="text-xs font-semibold text-foreground">Click to upload JSON file</span>
            <span className="text-[11px] text-muted-foreground mt-0.5">.json format</span>
            <input type="file" accept=".json" onChange={handleFileUpload} className="hidden" />
          </label>

          <div className="relative flex items-center justify-center">
            <div className="border-t border-border w-full" />
            <span className="bg-background px-2 text-[11px] text-muted-foreground uppercase font-semibold">
              Or paste JSON
            </span>
          </div>

          <div>
            <textarea
              value={jsonText}
              onChange={(e) => {
                setJsonText(e.target.value);
                if (feedback) setFeedback(null);
              }}
              placeholder='Paste Postman or DevLens collection JSON here...'
              rows={6}
              className="w-full rounded-md border border-border bg-muted/20 p-3 font-mono text-xs outline-none focus:border-primary"
            />
          </div>

          {feedback && (
            <div
              className={[
                "flex items-center gap-2 rounded-md p-3 text-xs",
                feedback.type === "success"
                  ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30"
                  : "bg-destructive/10 text-destructive border border-destructive/30",
              ].join(" ")}
            >
              {feedback.type === "success" ? (
                <CheckCircle2 className="size-4 shrink-0" />
              ) : (
                <AlertCircle className="size-4 shrink-0" />
              )}
              <span>{feedback.message}</span>
            </div>
          )}
        </div>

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
            disabled={!jsonText.trim()}
            className="rounded-md bg-foreground px-4 py-2 text-xs font-semibold text-background hover:opacity-90 disabled:opacity-50 transition-opacity"
          >
            Import Collection
          </button>
        </div>
      </div>
    </div>
  );
}
