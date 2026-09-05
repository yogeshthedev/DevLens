import { useState, useMemo, useDeferredValue, useTransition } from "react";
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
  Sparkles,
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
  const [, startTransition] = useTransition();

  // Deferred text to keep typing lightning-fast without blocking the main UI thread
  const deferredJson = useDeferredValue(jsonText);

  // Statistical metrics and validation status calculated on deferred state
  const stats = useMemo(() => calculateJsonStats(deferredJson), [deferredJson]);

  // Parsed object for Tree & Schema View
  const parsedData = useMemo(() => {
    if (!stats.isValid || !deferredJson.trim()) return null;
    try {
      return JSON.parse(deferredJson);
    } catch {
      return null;
    }
  }, [deferredJson, stats.isValid]);

  function handleTabChange(tab: JsonViewerTab) {
    startTransition(() => {
      setActiveTab(tab);
    });
  }

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const content = evt.target?.result as string;
      if (content) {
        setJsonText(content);
        startTransition(() => {
          setActiveTab("tree");
        });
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
    <div className="w-full space-y-5">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Braces className="size-5 text-primary" />
            <span>JSON Inspector & Formatter</span>
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Ultra-fast JSON viewer, tree inspector, schema generator, and syntax validator.
          </p>
        </div>

        {/* Quick Action Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          <label className="flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer shadow-2xs">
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
            className="flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-50 transition-colors shadow-2xs cursor-pointer"
          >
            <Download className="size-3.5" />
            <span>Download</span>
          </button>
        </div>
      </div>

      {/* Stats Summary Bar (Full Width Responsive Grid) */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {/* Validation status */}
        <div className="rounded-xl border border-border bg-background p-3 shadow-2xs flex items-center gap-2.5">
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
              {!jsonText.trim() ? "Empty" : stats.isValid ? "Valid JSON" : "Syntax Error"}
            </span>
          </div>
        </div>

        {/* Size */}
        <div className="rounded-xl border border-border bg-background p-3 shadow-2xs flex items-center gap-2.5">
          <Database className="size-4 text-blue-500 shrink-0" />
          <div className="min-w-0">
            <span className="block text-[10px] uppercase font-semibold text-muted-foreground">Payload Size</span>
            <span className="block text-xs font-bold font-mono text-foreground truncate">
              {formatBytes(stats.sizeBytes)}
            </span>
          </div>
        </div>

        {/* Keys Count */}
        <div className="rounded-xl border border-border bg-background p-3 shadow-2xs flex items-center gap-2.5">
          <Braces className="size-4 text-purple-500 shrink-0" />
          <div className="min-w-0">
            <span className="block text-[10px] uppercase font-semibold text-muted-foreground">Total Keys</span>
            <span className="block text-xs font-bold font-mono text-foreground truncate">
              {stats.keyCount.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Depth */}
        <div className="rounded-xl border border-border bg-background p-3 shadow-2xs flex items-center gap-2.5">
          <Layers className="size-4 text-amber-500 shrink-0" />
          <div className="min-w-0">
            <span className="block text-[10px] uppercase font-semibold text-muted-foreground">Max Depth</span>
            <span className="block text-xs font-bold font-mono text-foreground truncate">
              {stats.depth} level{stats.depth > 1 ? "s" : ""}
            </span>
          </div>
        </div>

        {/* Root Type */}
        <div className="col-span-2 sm:col-span-1 rounded-xl border border-border bg-background p-3 shadow-2xs flex items-center gap-2.5">
          <FileCode className="size-4 text-indigo-500 shrink-0" />
          <div className="min-w-0">
            <span className="block text-[10px] uppercase font-semibold text-muted-foreground">Root Structure</span>
            <span className="block text-xs font-bold uppercase font-mono text-foreground truncate">
              {stats.rootType}
            </span>
          </div>
        </div>
      </div>

      {/* Segmented Tabs Switcher */}
      <div className="flex items-center gap-1.5 p-1 rounded-xl border border-border bg-muted/30 w-full sm:w-fit shadow-2xs">
        <button
          type="button"
          onClick={() => handleTabChange("raw")}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
            activeTab === "raw"
              ? "bg-background text-foreground shadow-2xs font-bold"
              : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
          }`}
        >
          <Code2 className="size-3.5 text-indigo-500" />
          <span>Raw Editor</span>
        </button>

        <button
          type="button"
          onClick={() => handleTabChange("tree")}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
            activeTab === "tree"
              ? "bg-background text-foreground shadow-2xs font-bold"
              : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
          }`}
        >
          <FolderTree className="size-3.5 text-blue-500" />
          <span>Tree Inspector</span>
        </button>

        <button
          type="button"
          onClick={() => handleTabChange("schema")}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
            activeTab === "schema"
              ? "bg-background text-foreground shadow-2xs font-bold"
              : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
          }`}
        >
          <FileCode className="size-3.5 text-purple-500" />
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
            <div className="py-14 text-center text-xs text-muted-foreground border border-dashed border-border rounded-2xl p-6 bg-muted/10">
              <Braces className="size-8 mx-auto mb-2 opacity-30 text-muted-foreground" />
              <p className="font-semibold text-foreground text-sm">No JSON loaded</p>
              <p className="mt-1 text-xs">Paste your JSON in the Raw Editor or upload a .json file to view tree hierarchy.</p>
              <button
                type="button"
                onClick={() => handleTabChange("raw")}
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-foreground px-3.5 py-1.5 text-xs font-semibold text-background hover:opacity-90 transition-opacity cursor-pointer shadow-2xs"
              >
                <Sparkles className="size-3.5" />
                <span>Go to Raw Editor</span>
              </button>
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
