import { useState, useMemo } from "react";
import {
  Split,
  Columns,
  Rows,
  PlusCircle,
  MinusCircle,
  Copy,
  Check,
  Download,
  CheckCircle2,
  RefreshCw,
  FileCode2,
} from "lucide-react";
import type { DiffViewMode } from "./types";
import { computeLineDiff } from "./utils/diff-engine";
import { DiffInputPanel } from "./components/diff-input-panel";
import { DiffSplitView } from "./components/diff-split-view";
import { DiffUnifiedView } from "./components/diff-unified-view";

export function DiffFeaturePage() {
  const [leftText, setLeftText] = useState<string>("");
  const [rightText, setRightText] = useState<string>("");
  const [leftTitle, setLeftTitle] = useState<string>("Original");
  const [rightTitle, setRightTitle] = useState<string>("Modified");

  const [viewMode, setViewMode] = useState<DiffViewMode>("split");
  const [ignoreWhitespace, setIgnoreWhitespace] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  // Compute live diff
  const { changes, stats } = useMemo(
    () =>
      computeLineDiff(leftText, rightText, {
        ignoreWhitespace,
      }),
    [leftText, rightText, ignoreWhitespace],
  );

  function handleSwap() {
    setLeftText(rightText);
    setRightText(leftText);
    setLeftTitle(rightTitle);
    setRightTitle(leftTitle);
  }

  function handleCopyDiffText() {
    const lines = changes.map((c) => {
      if (c.type === "added") return `+ ${c.rightContent}`;
      if (c.type === "removed") return `- ${c.leftContent}`;
      if (c.type === "modified")
        return `- ${c.leftContent}\n+ ${c.rightContent}`;
      return `  ${c.leftContent}`;
    });
    navigator.clipboard.writeText(lines.join("\n"));
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  }

  function handleDownloadDiff() {
    const lines = changes.map((c) => {
      if (c.type === "added") return `+ ${c.rightContent}`;
      if (c.type === "removed") return `- ${c.leftContent}`;
      if (c.type === "modified")
        return `- ${c.leftContent}\n+ ${c.rightContent}`;
      return `  ${c.leftContent}`;
    });
    const blob = new Blob([lines.join("\n")], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `devlens-diff-${new Date().toISOString().slice(0, 10)}.patch`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  const hasContent = Boolean(leftText.trim() || rightText.trim());

  return (
    <div className="space-y-4">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Split className="size-5" />
            <span>Diff Viewer & Comparator</span>
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Compare API payloads, JSON structures, headers, and code responses with side-by-side or unified diffs.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={handleCopyDiffText}
            disabled={!hasContent}
            className="flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-50 transition-colors"
          >
            {copied ? (
              <Check className="size-3 text-emerald-500" />
            ) : (
              <Copy className="size-3" />
            )}
            <span>Copy Diff</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadDiff}
            disabled={!hasContent}
            className="flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-50 transition-colors"
          >
            <Download className="size-3" />
            <span>Export Patch</span>
          </button>
        </div>
      </div>

      {/* Stats Summary Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        {/* Similarity Match */}
        <div className="rounded-lg border border-border bg-background p-2.5 shadow-2xs flex items-center gap-2">
          <CheckCircle2 className="size-4 text-emerald-500 shrink-0" />
          <div className="min-w-0">
            <span className="block text-[10px] uppercase font-semibold text-muted-foreground">
              Similarity
            </span>
            <span className="block text-xs font-bold font-mono text-emerald-600 dark:text-emerald-400 truncate">
              {!hasContent ? "100%" : `${stats.similarityPercentage}% match`}
            </span>
          </div>
        </div>

        {/* Additions */}
        <div className="rounded-lg border border-border bg-background p-2.5 shadow-2xs flex items-center gap-2">
          <PlusCircle className="size-4 text-emerald-500 shrink-0" />
          <div className="min-w-0">
            <span className="block text-[10px] uppercase font-semibold text-muted-foreground">
              Additions
            </span>
            <span className="block text-xs font-bold font-mono text-emerald-600 dark:text-emerald-400 truncate">
              +{stats.additions} lines
            </span>
          </div>
        </div>

        {/* Deletions */}
        <div className="rounded-lg border border-border bg-background p-2.5 shadow-2xs flex items-center gap-2">
          <MinusCircle className="size-4 text-rose-500 shrink-0" />
          <div className="min-w-0">
            <span className="block text-[10px] uppercase font-semibold text-muted-foreground">
              Deletions
            </span>
            <span className="block text-xs font-bold font-mono text-rose-600 dark:text-rose-400 truncate">
              -{stats.deletions} lines
            </span>
          </div>
        </div>

        {/* Modifications */}
        <div className="rounded-lg border border-border bg-background p-2.5 shadow-2xs flex items-center gap-2">
          <RefreshCw className="size-4 text-amber-500 shrink-0" />
          <div className="min-w-0">
            <span className="block text-[10px] uppercase font-semibold text-muted-foreground">
              Modified
            </span>
            <span className="block text-xs font-bold font-mono text-amber-600 dark:text-amber-400 truncate">
              ~{stats.modifications} lines
            </span>
          </div>
        </div>

        {/* Unchanged */}
        <div className="col-span-2 sm:col-span-1 rounded-lg border border-border bg-background p-2.5 shadow-2xs flex items-center gap-2">
          <FileCode2 className="size-4 text-muted-foreground shrink-0" />
          <div className="min-w-0">
            <span className="block text-[10px] uppercase font-semibold text-muted-foreground">
              Identical
            </span>
            <span className="block text-xs font-bold font-mono text-muted-foreground truncate">
              {stats.unchanged} lines
            </span>
          </div>
        </div>
      </div>

      {/* Input Editors Panel */}
      <DiffInputPanel
        leftText={leftText}
        setLeftText={setLeftText}
        rightText={rightText}
        setRightText={setRightText}
        leftTitle={leftTitle}
        setLeftTitle={setLeftTitle}
        rightTitle={rightTitle}
        setRightTitle={setRightTitle}
        onSwap={handleSwap}
      />

      {/* View Mode & Options Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-2 border-t border-border">
        {/* Split vs Unified Toggle */}
        <div className="flex items-center rounded-lg border border-border bg-muted/40 p-0.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setViewMode("split")}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
              viewMode === "split"
                ? "bg-background text-foreground shadow-2xs font-semibold"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Columns className="size-3.5" />
            <span>Side-by-Side</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode("unified")}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
              viewMode === "unified"
                ? "bg-background text-foreground shadow-2xs font-semibold"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Rows className="size-3.5" />
            <span>Unified View</span>
          </button>
        </div>

        {/* Options */}
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <label className="flex items-center gap-1.5 cursor-pointer hover:text-foreground">
            <input
              type="checkbox"
              checked={ignoreWhitespace}
              onChange={(e) => setIgnoreWhitespace(e.target.checked)}
              className="rounded border-border accent-primary cursor-pointer size-3.5"
            />
            <span>Ignore Whitespace Changes</span>
          </label>
        </div>
      </div>

      {/* Diff Result Rendering */}
      <div>
        {viewMode === "split" ? (
          <DiffSplitView
            changes={changes}
            leftTitle={leftTitle}
            rightTitle={rightTitle}
          />
        ) : (
          <DiffUnifiedView changes={changes} />
        )}
      </div>
    </div>
  );
}
