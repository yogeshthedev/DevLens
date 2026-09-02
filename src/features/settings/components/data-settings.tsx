import { useState } from "react";
import {
  Download,
  Upload,
  AlertTriangle,
  CheckCircle2,
  RotateCcw,
  Trash2,
  Database,
} from "lucide-react";
import { useCollectionsStore } from "../../collections/store/collections-store";
import { useEnvironmentsStore } from "../../environments/store/environments-store";
import { useHistoryStore } from "../../history/store/history-store";
import { useSettingsStore } from "../store/settings-store";

export function DataSettings() {
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const exportAllCollections = useCollectionsStore(
    (state) => state.exportCollectionJson,
  );
  const clearHistory = useHistoryStore((state) => state.clearHistory);
  const resetSettings = useSettingsStore((state) => state.resetToDefaults);

  function handleExportWorkspaceBackup() {
    const backup = {
      app: "DevLens",
      version: "1.0.0",
      timestamp: new Date().toISOString(),
      collections: JSON.parse(exportAllCollections()),
      environments: useEnvironmentsStore.getState().environments,
      globalVariables: useEnvironmentsStore.getState().globalVariables,
      history: useHistoryStore.getState().entries,
      settings: useSettingsStore.getState(),
    };

    const json = JSON.stringify(backup, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `devlens-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setSuccessMessage("Workspace backup downloaded successfully!");
    setTimeout(() => setSuccessMessage(null), 3000);
  }

  function handleImportWorkspaceBackup(
    e: React.ChangeEvent<HTMLInputElement>,
  ) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const content = evt.target?.result as string;
        const parsed = JSON.parse(content);

        if (parsed.environments) {
          useEnvironmentsStore.setState({
            environments: parsed.environments,
            globalVariables: parsed.globalVariables || [],
          });
        }
        if (parsed.collections) {
          useCollectionsStore.setState({
            collections: parsed.collections,
          });
        }
        if (parsed.history) {
          useHistoryStore.setState({
            entries: parsed.history,
          });
        }

        setSuccessMessage("Workspace restored successfully from backup!");
        setTimeout(() => setSuccessMessage(null), 3000);
      } catch {
        alert("Invalid backup file format. Please upload a valid JSON backup file.");
      }
    };
    reader.readAsText(file);
  }

  function handleClearHistory() {
    if (window.confirm("Are you sure you want to clear all request execution history?")) {
      clearHistory();
      setSuccessMessage("Request history cleared successfully.");
      setTimeout(() => setSuccessMessage(null), 3000);
    }
  }

  function handleFactoryReset() {
    if (
      window.confirm(
        "WARNING: This will erase all local collections, environments, history, and settings. Are you sure you want to proceed?",
      )
    ) {
      localStorage.removeItem("devlens-workspace-store");
      localStorage.removeItem("devlens-collections-store");
      localStorage.removeItem("devlens-environments-store");
      localStorage.removeItem("devlens-history-store");
      localStorage.removeItem("devlens-settings-store");
      resetSettings();
      window.location.reload();
    }
  }

  return (
    <div className="space-y-6">
      {successMessage && (
        <div className="flex items-center gap-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-3.5 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
          <CheckCircle2 className="size-4 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Card 1: Backup & Migration */}
      <div className="rounded-2xl border border-border bg-card/60 p-5 sm:p-6 shadow-2xs space-y-5">
        <div>
          <h2 className="text-sm font-bold text-foreground">
            Backup & Migration
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Export a full JSON snapshot of your collections and variables, or restore an existing backup.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
          <button
            type="button"
            onClick={handleExportWorkspaceBackup}
            className="flex items-center justify-center gap-2 rounded-xl bg-foreground px-4 py-2.5 text-xs font-semibold text-background hover:opacity-90 transition-opacity shadow-2xs cursor-pointer"
          >
            <Download className="size-3.5" />
            <span>Export JSON Backup</span>
          </button>

          <label className="flex items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 py-2.5 text-xs font-semibold text-foreground hover:bg-muted transition-colors shadow-2xs cursor-pointer">
            <Upload className="size-3.5" />
            <span>Restore From File</span>
            <input
              type="file"
              accept=".json,application/json"
              onChange={handleImportWorkspaceBackup}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Card 2: MongoDB Persistence Status */}
      <div className="rounded-2xl border border-border bg-card/60 p-5 sm:p-6 shadow-2xs space-y-4">
        <div>
          <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
            <Database className="size-4 text-primary" />
            <span>MongoDB Real-Time Storage</span>
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            All data changes are automatically saved to your local database instance.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border border-border bg-background">
          <span className="text-xs font-semibold text-muted-foreground">Database URI:</span>
          <code className="text-xs font-mono font-bold text-foreground bg-muted/50 px-2.5 py-1 rounded-md border border-border">
            mongodb://127.0.0.1:27017/devlens
          </code>
        </div>
      </div>

      {/* Card 3: Danger Zone */}
      <div className="rounded-2xl border border-destructive/20 bg-destructive/5 p-5 sm:p-6 shadow-2xs space-y-4">
        <div className="flex items-center gap-2 text-destructive">
          <AlertTriangle className="size-4" />
          <h2 className="text-sm font-bold">Danger Zone</h2>
        </div>
        <p className="text-xs text-muted-foreground">
          Destructive actions that cannot be reversed.
        </p>

        <div className="divide-y divide-destructive/10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3 first:pt-0">
            <div>
              <span className="block text-xs font-semibold text-foreground">
                Clear Request Execution History
              </span>
              <span className="block text-xs text-muted-foreground">
                Delete all recorded HTTP call history and response metrics.
              </span>
            </div>
            <button
              type="button"
              onClick={handleClearHistory}
              className="flex items-center gap-1.5 self-start sm:self-auto rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold text-destructive hover:bg-destructive/10 transition-colors shadow-2xs cursor-pointer"
            >
              <Trash2 className="size-3.5" />
              <span>Clear History</span>
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3 last:pb-0">
            <div>
              <span className="block text-xs font-semibold text-destructive">
                Factory Reset DevLens
              </span>
              <span className="block text-xs text-muted-foreground">
                Permanently erase all local collections, environments, and stored settings.
              </span>
            </div>
            <button
              type="button"
              onClick={handleFactoryReset}
              className="flex items-center gap-1.5 self-start sm:self-auto rounded-lg bg-destructive px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-destructive/90 transition-colors shadow-2xs cursor-pointer"
            >
              <RotateCcw className="size-3.5" />
              <span>Reset Everything</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
