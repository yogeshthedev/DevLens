import { useState, useMemo } from "react";
import {
  Braces,
  FolderTree,
  Code2,
  FileCode,
  Upload,
  Download,
  CheckCircle2,
  AlertCircle,
  Database,
  Layers,
} from "lucide-react";
import type { JsonViewerTab } from "./types";
import { calculateJsonStats } from "./utils/json-helpers";
import { JsonTreeView } from "./components/json-tree-view";
import { JsonRawEditor } from "./components/json-raw-editor";
import { JsonSchemaView } from "./components/json-schema-view";
import { formatBytes } from "../request-builder/utils/formatters";

export function JsonViewerFeaturePage() {
  const [jsonText, setJsonText] = useState<string>("");
  const [activeTab, setActiveTab] = useState<JsonViewerTab>("raw");

  // Statistical metrics and validation status
  const stats = useMemo(() => calculateJsonStats(jsonText), [jsonText]);

  // Parsed object for Tree & Schema
  const parsedData = useMemo(() => {
    if (!stats.isValid || !jsonText.trim()) return null;
    try {
      return JSON.parse(jsonText);
    } catch {
      return null;
    }
  }, [jsonText, stats.isValid]);

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const content = evt.target?.result as string;
      if (content) {
        setJsonText(content);
        setActiveTab("tree");
      }
    };
    reader.readAsText(file);
  }

  function handleDownload() {
    if (!jsonText.trim()) return;
    const blob = new Blob([jsonText], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "devlens-data.json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-4">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Braces className="size-5" />
            <span>JSON Viewer & Formatter</span>
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Inspect, validate, format, search, and generate schemas for JSON payloads.
          </p>
        </div>

        {/* Quick Action Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          <label className="flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer">
            <Upload className="size-3.5" />
            <span>Upload JSON</span>
            <input
              type="file"
              accept=".json,application/json"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>

          <button
            type="button"
            onClick={handleDownload}
            disabled={!jsonText.trim()}
            className="flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-50 transition-colors"
          >
            <Download className="size-3.5" />
            <span>Download</span>
          </button>
        </div>
      </div>

      {/* Stats Summary Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        {/* Validation status */}
        <div className="rounded-lg border border-border bg-background p-2.5 shadow-2xs flex items-center gap-2">
          {stats.isValid ? (
            <CheckCircle2 className="size-4 text-emerald-500 shrink-0" />
          ) : (
            <AlertCircle className="size-4 text-muted-foreground shrink-0" />
          )}
          <div className="min-w-0">
            <span className="block text-[10px] uppercase font-semibold text-muted-foreground">Status</span>
            <span
              className={`block text-xs font-bold truncate ${
                !jsonText.trim()
                  ? "text-muted-foreground"
                  : stats.isValid
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-destructive"
              }`}
            >
              {!jsonText.trim() ? "Empty" : stats.isValid ? "Valid JSON" : "Invalid Syntax"}
            </span>
          </div>
        </div>

        {/* Size */}
        <div className="rounded-lg border border-border bg-background p-2.5 shadow-2xs flex items-center gap-2">
          <Database className="size-4 text-blue-500 shrink-0" />
          <div className="min-w-0">
            <span className="block text-[10px] uppercase font-semibold text-muted-foreground">Size</span>
            <span className="block text-xs font-bold font-mono text-foreground truncate">
              {formatBytes(stats.sizeBytes)}
            </span>
          </div>
        </div>

        {/* Keys Count */}
        <div className="rounded-lg border border-border bg-background p-2.5 shadow-2xs flex items-center gap-2">
          <Braces className="size-4 text-purple-500 shrink-0" />
          <div className="min-w-0">
            <span className="block text-[10px] uppercase font-semibold text-muted-foreground">Total Keys</span>
            <span className="block text-xs font-bold font-mono text-foreground truncate">
              {stats.keyCount}
            </span>
          </div>
        </div>

        {/* Depth */}
        <div className="rounded-lg border border-border bg-background p-2.5 shadow-2xs flex items-center gap-2">
          <Layers className="size-4 text-amber-500 shrink-0" />
          <div className="min-w-0">
            <span className="block text-[10px] uppercase font-semibold text-muted-foreground">Max Depth</span>
            <span className="block text-xs font-bold font-mono text-foreground truncate">
              {stats.depth} level{stats.depth > 1 ? "s" : ""}
            </span>
          </div>
        </div>

        {/* Root Type */}
        <div className="col-span-2 sm:col-span-1 rounded-lg border border-border bg-background p-2.5 shadow-2xs flex items-center gap-2">
          <FileCode className="size-4 text-indigo-500 shrink-0" />
          <div className="min-w-0">
            <span className="block text-[10px] uppercase font-semibold text-muted-foreground">Root</span>
            <span className="block text-xs font-bold uppercase font-mono text-foreground truncate">
              {stats.rootType}
            </span>
          </div>
        </div>
      </div>

      {/* Tabs Switcher */}
      <div className="flex items-center gap-1.5 border-b border-border text-xs">
        <button
          type="button"
          onClick={() => setActiveTab("raw")}
          className={`flex items-center gap-1.5 px-3.5 py-2 font-medium border-b-2 transition-all ${
            activeTab === "raw"
              ? "border-primary text-foreground font-semibold"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          <Code2 className="size-3.5" />
          <span>Raw Editor</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("tree")}
          className={`flex items-center gap-1.5 px-3.5 py-2 font-medium border-b-2 transition-all ${
            activeTab === "tree"
              ? "border-primary text-foreground font-semibold"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          <FolderTree className="size-3.5" />
          <span>Tree Inspector</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("schema")}
          className={`flex items-center gap-1.5 px-3.5 py-2 font-medium border-b-2 transition-all ${
            activeTab === "schema"
              ? "border-primary text-foreground font-semibold"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          <FileCode className="size-3.5" />
          <span>Schema Generator</span>
        </button>
      </div>

      {/* Active Tab Panel */}
      <div>
        {activeTab === "raw" && (
          <JsonRawEditor
            value={jsonText}
            onChange={setJsonText}
            stats={stats}
          />
        )}

        {activeTab === "tree" && (
          !jsonText.trim() ? (
            <div className="py-12 text-center text-xs text-muted-foreground border border-dashed border-border rounded-xl p-4">
              <Braces className="size-8 mx-auto mb-2 opacity-30 text-muted-foreground" />
              <p className="font-semibold text-foreground text-sm">No JSON loaded</p>
              <p className="mt-1 text-xs">Paste your JSON in the Raw Editor or upload a .json file to view tree hierarchy.</p>
            </div>
          ) : stats.isValid && parsedData !== null ? (
            <JsonTreeView data={parsedData} />
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-xs text-destructive">
                Cannot render Tree Inspector because JSON syntax contains errors. Switch to <strong>Raw Editor</strong> to review or fix syntax.
              </div>
              <JsonRawEditor
                value={jsonText}
                onChange={setJsonText}
                stats={stats}
              />
            </div>
          )
        )}

        {activeTab === "schema" && (
          <JsonSchemaView
            data={parsedData}
            isValid={stats.isValid && Boolean(jsonText.trim())}
          />
        )}
      </div>
    </div>
  );
}
