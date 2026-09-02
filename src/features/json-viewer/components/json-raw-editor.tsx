import { useState } from "react";
import {
  Copy,
  Check,
  Sparkles,
  Minimize2,
  ArrowDownAZ,
  Trash2,
  AlertCircle,
} from "lucide-react";
import type { JsonStats } from "../types";
import {
  formatJson,
  minifyJson,
  sortJsonKeys,
} from "../utils/json-helpers";

type JsonRawEditorProps = {
  value: string;
  onChange: (val: string) => void;
  stats: JsonStats;
};

export function JsonRawEditor({
  value,
  onChange,
  stats,
}: JsonRawEditorProps) {
  const [copied, setCopied] = useState(false);

  function handleCopy() {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  }

  function handlePrettify() {
    onChange(formatJson(value, 2));
  }

  function handleMinify() {
    onChange(minifyJson(value));
  }

  function handleSort() {
    onChange(sortJsonKeys(value));
  }

  function handleClear() {
    onChange("");
  }

  return (
    <div className="space-y-3">
      {/* Editor Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handlePrettify}
            title="Prettify JSON with 2-space indentation"
            className="flex items-center gap-1 rounded-md border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-muted transition-colors"
          >
            <Sparkles className="size-3 text-amber-500" />
            <span>Format</span>
          </button>

          <button
            type="button"
            onClick={handleMinify}
            title="Minify JSON into single line"
            className="flex items-center gap-1 rounded-md border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-muted transition-colors"
          >
            <Minimize2 className="size-3" />
            <span>Minify</span>
          </button>

          <button
            type="button"
            onClick={handleSort}
            title="Sort object keys alphabetically"
            className="flex items-center gap-1 rounded-md border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-muted transition-colors"
          >
            <ArrowDownAZ className="size-3" />
            <span>Sort Keys</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleCopy}
            disabled={!value}
            className="flex items-center gap-1 rounded-md border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-50 transition-colors"
          >
            {copied ? (
              <Check className="size-3 text-emerald-500" />
            ) : (
              <Copy className="size-3" />
            )}
            <span>Copy</span>
          </button>

          <button
            type="button"
            onClick={handleClear}
            disabled={!value}
            className="flex items-center gap-1 rounded-md border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/10 disabled:opacity-50 transition-colors"
          >
            <Trash2 className="size-3" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* Syntax Error Callout */}
      {!stats.isValid && stats.error && value.trim() && (
        <div className="flex items-start gap-2 rounded-lg bg-red-500/10 border border-red-500/20 p-3 text-xs text-red-600 dark:text-red-400">
          <AlertCircle className="size-4 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold">Invalid JSON Syntax:</span>
            <p className="mt-0.5 font-mono text-[11px]">{stats.error}</p>
            {stats.errorLine && (
              <span className="text-[10px] opacity-80">
                Line {stats.errorLine}, Column {stats.errorColumn}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Raw Textarea Editor */}
      <div className="rounded-xl border border-border bg-background overflow-hidden shadow-2xs">
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Paste or type JSON here..."
          rows={18}
          spellCheck={false}
          className="w-full bg-background p-4 font-mono text-xs text-foreground outline-none resize-y min-h-[380px]"
        />
      </div>
    </div>
  );
}
