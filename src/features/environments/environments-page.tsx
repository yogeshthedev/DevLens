import { useState } from "react";
import {
  Globe,
  Plus,
  Upload,
  Download,
  CheckCircle2,
  Radio,
  Edit2,
  Trash2,
  Copy,
  Layers,
  Sparkles,
} from "lucide-react";
import { useEnvironmentsStore } from "./store/environments-store";
import type { Environment } from "./types";
import { EnvironmentVariablesTable } from "./components/environment-variables-table";
import { CreateEnvironmentModal } from "./components/create-environment-modal";
import { ImportEnvironmentModal } from "./components/import-environment-modal";

export function EnvironmentsFeaturePage() {
  const environments = useEnvironmentsStore((state) => state.environments);
  const globalVariables = useEnvironmentsStore((state) => state.globalVariables);
  const activeEnvironmentId = useEnvironmentsStore(
    (state) => state.activeEnvironmentId,
  );
  const setActiveEnvironmentId = useEnvironmentsStore(
    (state) => state.setActiveEnvironmentId,
  );
  const duplicateEnvironment = useEnvironmentsStore(
    (state) => state.duplicateEnvironment,
  );
  const deleteEnvironment = useEnvironmentsStore(
    (state) => state.deleteEnvironment,
  );
  const exportEnvironmentJson = useEnvironmentsStore(
    (state) => state.exportEnvironmentJson,
  );

  // Variable Actions
  const addVariable = useEnvironmentsStore((state) => state.addVariable);
  const updateVariable = useEnvironmentsStore((state) => state.updateVariable);
  const removeVariable = useEnvironmentsStore((state) => state.removeVariable);
  const toggleVariable = useEnvironmentsStore((state) => state.toggleVariable);

  // Global Variable Actions
  const addGlobalVariable = useEnvironmentsStore(
    (state) => state.addGlobalVariable,
  );
  const updateGlobalVariable = useEnvironmentsStore(
    (state) => state.updateGlobalVariable,
  );
  const removeGlobalVariable = useEnvironmentsStore(
    (state) => state.removeGlobalVariable,
  );
  const toggleGlobalVariable = useEnvironmentsStore(
    (state) => state.toggleGlobalVariable,
  );

  const [selectedId, setSelectedId] = useState<string | "globals">(
    environments[0]?.id || "globals",
  );
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [envToEdit, setEnvToEdit] = useState<Environment | null>(null);

  const isGlobals = selectedId === "globals";
  const currentEnv = environments.find((e) => e.id === selectedId) || null;
  const isActive = !isGlobals && activeEnvironmentId === currentEnv?.id;

  function handleOpenCreate() {
    setEnvToEdit(null);
    setIsCreateModalOpen(true);
  }

  function handleOpenEdit(env: Environment) {
    setEnvToEdit(env);
    setIsCreateModalOpen(true);
  }

  function handleExport(targetId: string | "globals") {
    const json = exportEnvironmentJson(targetId);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `devlens-${targetId === "globals" ? "globals" : `env-${targetId}`}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function handleDelete(id: string, name: string) {
    if (window.confirm(`Delete environment "${name}"?`)) {
      deleteEnvironment(id);
      setSelectedId("globals");
    }
  }

  return (
    <div className="space-y-4">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Globe className="size-5" />
            <span>Environments & Variables</span>
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Configure dynamic variables (e.g. <code className="font-mono text-foreground font-semibold">&#123;&#123;baseUrl&#125;&#125;</code>) for dev, staging, or production.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsImportModalOpen(true)}
            className="flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <Upload className="size-3.5" />
            <span>Import</span>
          </button>

          <button
            type="button"
            onClick={handleOpenCreate}
            className="flex items-center gap-1.5 rounded-lg bg-foreground px-3 py-1.5 text-xs font-semibold text-background hover:opacity-90 transition-opacity"
          >
            <Plus className="size-3.5" />
            <span>New Environment</span>
          </button>
        </div>
      </div>

      {/* Environment Selector Horizontal Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-border text-xs scrollbar-none">
        {/* Global Variables Tab */}
        <button
          type="button"
          onClick={() => setSelectedId("globals")}
          className={`flex items-center gap-2 rounded-lg px-3 py-2 font-medium whitespace-nowrap transition-colors ${
            isGlobals
              ? "bg-muted text-foreground border border-border font-semibold shadow-2xs"
              : "text-muted-foreground hover:bg-muted/40 hover:text-foreground"
          }`}
        >
          <Globe className="size-3.5 text-blue-500" />
          <span>Global Variables</span>
          <span className="rounded-full bg-background px-1.5 py-0.2 text-[10px] font-mono text-muted-foreground border border-border">
            {globalVariables.length}
          </span>
        </button>

        {/* Custom Environments Tabs */}
        {environments.map((env) => {
          const isSelected = selectedId === env.id;
          const isEnvActive = activeEnvironmentId === env.id;

          return (
            <button
              key={env.id}
              type="button"
              onClick={() => setSelectedId(env.id)}
              className={`flex items-center gap-2 rounded-lg px-3 py-2 font-medium whitespace-nowrap transition-colors ${
                isSelected
                  ? "bg-muted text-foreground border border-border font-semibold shadow-2xs"
                  : "text-muted-foreground hover:bg-muted/40 hover:text-foreground"
              }`}
            >
              <Layers className="size-3.5 text-primary" />
              <span>{env.name}</span>
              {isEnvActive && (
                <span className="rounded bg-emerald-500/15 px-1.5 py-0.2 text-[9px] font-bold text-emerald-600 dark:text-emerald-400">
                  ACTIVE
                </span>
              )}
              <span className="rounded-full bg-background px-1.5 py-0.2 text-[10px] font-mono text-muted-foreground border border-border">
                {env.variables.length}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Content Area */}
      <div className="rounded-xl border border-border bg-background p-4 sm:p-5 shadow-2xs space-y-4">
        {/* Environment Title & Action Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border">
          <div className="flex items-center gap-3">
            <h2 className="text-base font-bold text-foreground">
              {isGlobals ? "Global Variables" : currentEnv?.name}
            </h2>

            {!isGlobals && currentEnv && (
              <button
                type="button"
                onClick={() =>
                  setActiveEnvironmentId(isActive ? null : currentEnv.id)
                }
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium transition-all ${
                  isActive
                    ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30"
                    : "bg-muted text-muted-foreground hover:text-foreground border border-border"
                }`}
              >
                {isActive ? (
                  <>
                    <CheckCircle2 className="size-3.5 text-emerald-500" />
                    <span>Active in Workspace</span>
                  </>
                ) : (
                  <>
                    <Radio className="size-3.5" />
                    <span>Set as Active</span>
                  </>
                )}
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => handleExport(selectedId)}
              className="flex items-center gap-1 rounded-md border border-border px-2.5 py-1 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <Download className="size-3" />
              <span>Export</span>
            </button>

            {!isGlobals && currentEnv && (
              <>
                <button
                  type="button"
                  onClick={() => handleOpenEdit(currentEnv)}
                  className="flex items-center gap-1 rounded-md border border-border px-2.5 py-1 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <Edit2 className="size-3" />
                  <span>Edit</span>
                </button>

                <button
                  type="button"
                  onClick={() => duplicateEnvironment(currentEnv.id)}
                  className="flex items-center gap-1 rounded-md border border-border px-2.5 py-1 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <Copy className="size-3" />
                  <span>Duplicate</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(currentEnv.id, currentEnv.name)}
                  className="flex items-center gap-1 rounded-md border border-border px-2.5 py-1 text-xs font-medium text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="size-3" />
                  <span>Delete</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Variables Table */}
        {isGlobals ? (
          <EnvironmentVariablesTable
            variables={globalVariables}
            onAddVariable={addGlobalVariable}
            onUpdateVariable={updateGlobalVariable}
            onRemoveVariable={removeGlobalVariable}
            onToggleVariable={toggleGlobalVariable}
            isGlobal={true}
          />
        ) : currentEnv ? (
          <EnvironmentVariablesTable
            variables={currentEnv.variables}
            onAddVariable={() => addVariable(currentEnv.id)}
            onUpdateVariable={(varId, updates) =>
              updateVariable(currentEnv.id, varId, updates)
            }
            onRemoveVariable={(varId) => removeVariable(currentEnv.id, varId)}
            onToggleVariable={(varId) => toggleVariable(currentEnv.id, varId)}
            isGlobal={false}
          />
        ) : null}

        {/* Subtle tip footer */}
        <div className="flex items-center gap-2 pt-2 text-[11px] text-muted-foreground">
          <Sparkles className="size-3 text-amber-500 shrink-0" />
          <span>
            Use <code className="font-mono text-foreground font-semibold">&#123;&#123;variable_name&#125;&#125;</code> in any request URL, Header, or Body.
          </span>
        </div>
      </div>

      {/* Modals */}
      <CreateEnvironmentModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        envIdToEdit={envToEdit?.id}
        initialName={envToEdit?.name}
        initialDescription={envToEdit?.description}
      />

      <ImportEnvironmentModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
      />
    </div>
  );
}
