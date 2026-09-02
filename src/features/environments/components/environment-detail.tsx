import {
  Globe,
  Download,
  CheckCircle2,
  Radio,
  Edit2,
  Trash2,
  Copy,
  Layers,
  Sparkles,
} from "lucide-react";
import { useEnvironmentsStore } from "../store/environments-store";
import type { Environment } from "../types";
import { EnvironmentVariablesTable } from "./environment-variables-table";

type EnvironmentDetailProps = {
  selectedId: string | "globals";
  onOpenEdit: (env: Environment) => void;
  onExport: (id: string | "globals") => void;
};

export function EnvironmentDetail({
  selectedId,
  onOpenEdit,
  onExport,
}: EnvironmentDetailProps) {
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

  const isGlobals = selectedId === "globals";
  const currentEnv = environments.find((e) => e.id === selectedId) || null;

  if (!isGlobals && !currentEnv) {
    return (
      <div className="rounded-xl border border-border bg-background p-12 text-center text-muted-foreground shadow-2xs">
        <Layers className="size-8 mx-auto mb-2 opacity-50" />
        <p className="text-sm font-medium">Select an environment from the sidebar</p>
      </div>
    );
  }

  const isActive = !isGlobals && activeEnvironmentId === currentEnv?.id;

  return (
    <div className="space-y-4">
      {/* Top Details Card */}
      <div className="rounded-xl border border-border bg-background p-4 sm:p-5 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              {isGlobals ? (
                <Globe className="size-5 text-blue-500" />
              ) : (
                <Layers className="size-5 text-primary" />
              )}
              <h2 className="text-lg font-bold tracking-tight text-foreground">
                {isGlobals ? "Global Variables" : currentEnv?.name}
              </h2>

              {!isGlobals && (
                <button
                  type="button"
                  onClick={() =>
                    setActiveEnvironmentId(isActive ? null : currentEnv?.id || null)
                  }
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold transition-all ${
                    isActive
                      ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 shadow-xs"
                      : "bg-muted text-muted-foreground hover:text-foreground border border-border"
                  }`}
                >
                  {isActive ? (
                    <>
                      <CheckCircle2 className="size-3.5 fill-emerald-500/20 text-emerald-500" />
                      <span>Active Scope</span>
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

            <p className="text-xs text-muted-foreground max-w-xl">
              {isGlobals
                ? "Global variables are always available in all requests regardless of the active environment."
                : currentEnv?.description ||
                  "Configure environment-specific variables like base URLs, tokens, and credentials."}
            </p>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => onExport(selectedId)}
              className="flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            >
              <Download className="size-3.5" />
              <span>Export</span>
            </button>

            {!isGlobals && currentEnv && (
              <>
                <button
                  type="button"
                  onClick={() => onOpenEdit(currentEnv)}
                  className="flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                >
                  <Edit2 className="size-3.5" />
                  <span>Edit</span>
                </button>

                <button
                  type="button"
                  onClick={() => duplicateEnvironment(currentEnv.id)}
                  className="flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                >
                  <Copy className="size-3.5" />
                  <span>Duplicate</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (
                      window.confirm(
                        `Delete environment "${currentEnv.name}"? This action cannot be undone.`,
                      )
                    ) {
                      deleteEnvironment(currentEnv.id);
                    }
                  }}
                  className="flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-red-500 hover:bg-red-500/10 transition-colors"
                >
                  <Trash2 className="size-3.5" />
                  <span>Delete</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Syntax Tip Callout */}
        <div className="flex items-start gap-2.5 rounded-lg bg-muted/30 border border-border p-3 text-xs text-muted-foreground">
          <Sparkles className="size-4 text-amber-500 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="font-semibold text-foreground">
              How to use variables in DevLens:
            </span>
            <p>
              Reference any active variable by typing double curly braces, e.g.{" "}
              <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-foreground border border-border">
                &#123;&#123;baseUrl&#125;&#125;/api/posts
              </code>{" "}
              or{" "}
              <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-foreground border border-border">
                Bearer &#123;&#123;apiKey&#125;&#125;
              </code>
              . DevLens will automatically interpolate them when sending HTTP requests!
            </p>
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
      </div>
    </div>
  );
}
