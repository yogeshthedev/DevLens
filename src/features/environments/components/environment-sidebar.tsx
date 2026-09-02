import { useState } from "react";
import {
  Globe,
  Plus,
  Search,
  CheckCircle2,
  Copy,
  Trash2,
  Edit2,
  Radio,
  Layers,
} from "lucide-react";
import { useEnvironmentsStore } from "../store/environments-store";
import type { Environment } from "../types";

type EnvironmentSidebarProps = {
  selectedId: string | "globals";
  onSelect: (id: string | "globals") => void;
  onOpenCreate: () => void;
  onOpenEdit: (env: Environment) => void;
};

export function EnvironmentSidebar({
  selectedId,
  onSelect,
  onOpenCreate,
  onOpenEdit,
}: EnvironmentSidebarProps) {
  const [search, setSearch] = useState("");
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

  const filteredEnvironments = environments.filter((env) =>
    env.name.toLowerCase().includes(search.toLowerCase()),
  );

  function handleDelete(e: React.MouseEvent, id: string, name: string) {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to delete environment "${name}"?`)) {
      deleteEnvironment(id);
      if (selectedId === id) {
        onSelect("globals");
      }
    }
  }

  function handleDuplicate(e: React.MouseEvent, id: string) {
    e.stopPropagation();
    duplicateEnvironment(id);
  }

  function handleEdit(e: React.MouseEvent, env: Environment) {
    e.stopPropagation();
    onOpenEdit(env);
  }

  return (
    <div className="rounded-xl border border-border bg-background p-3.5 space-y-3 shadow-2xs">
      {/* Header & New Env button */}
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Environments ({environments.length})
        </span>
        <button
          type="button"
          onClick={onOpenCreate}
          aria-label="Add environment"
          title="New Environment"
          className="flex items-center gap-1 rounded-md bg-foreground px-2 py-1 text-[11px] font-semibold text-background hover:opacity-90 transition-opacity"
        >
          <Plus className="size-3" />
          <span>New</span>
        </button>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="absolute left-2.5 top-2.5 size-3.5 text-muted-foreground" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter environments..."
          className="w-full rounded-md border border-border bg-muted/20 py-1.5 pl-8 pr-3 text-xs outline-none focus:border-primary"
        />
      </div>

      {/* Navigation List */}
      <div className="space-y-1">
        {/* Global Variables Entry */}
        <button
          type="button"
          onClick={() => onSelect("globals")}
          className={`w-full flex items-center justify-between rounded-lg p-2 text-left text-xs transition-colors ${
            selectedId === "globals"
              ? "bg-muted font-semibold text-foreground border border-border"
              : "text-muted-foreground hover:bg-muted/40 hover:text-foreground"
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <Globe className="size-4 text-blue-500 shrink-0" />
            <div className="truncate">
              <span className="block truncate font-medium text-foreground">
                Global Variables
              </span>
              <span className="block text-[10px] text-muted-foreground truncate">
                Always active across all scopes
              </span>
            </div>
          </div>
          <span className="ml-2 rounded-full bg-muted/80 px-1.5 py-0.5 text-[10px] font-mono text-muted-foreground shrink-0">
            {globalVariables.length}
          </span>
        </button>

        <div className="py-1">
          <div className="border-t border-border" />
        </div>

        {/* Custom Environments */}
        {filteredEnvironments.length === 0 ? (
          <div className="py-6 text-center text-xs text-muted-foreground">
            No environments found.
          </div>
        ) : (
          filteredEnvironments.map((env) => {
            const isSelected = selectedId === env.id;
            const isActive = activeEnvironmentId === env.id;

            return (
              <div
                key={env.id}
                onClick={() => onSelect(env.id)}
                className={`group relative flex items-center justify-between rounded-lg p-2 text-left text-xs cursor-pointer transition-colors ${
                  isSelected
                    ? "bg-muted text-foreground font-semibold border border-border"
                    : "text-muted-foreground hover:bg-muted/40 hover:text-foreground"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveEnvironmentId(isActive ? null : env.id);
                    }}
                    title={isActive ? "Active Environment (Click to deactivate)" : "Click to set as Active"}
                    className="shrink-0 p-0.5 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {isActive ? (
                      <CheckCircle2 className="size-4 text-emerald-500 fill-emerald-500/20" />
                    ) : (
                      <Radio className="size-4 text-muted-foreground/50 hover:text-muted-foreground" />
                    )}
                  </button>

                  <div className="truncate min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate font-medium text-foreground">
                        {env.name}
                      </span>
                      {isActive && (
                        <span className="rounded bg-emerald-500/10 px-1 py-0.2 text-[9px] font-bold text-emerald-600 dark:text-emerald-400">
                          ACTIVE
                        </span>
                      )}
                    </div>
                    {env.description && (
                      <span className="block text-[10px] text-muted-foreground truncate">
                        {env.description}
                      </span>
                    )}
                  </div>
                </div>

                {/* Right badges & Hover actions */}
                <div className="flex items-center gap-1 shrink-0">
                  <span className="rounded-full bg-muted/80 px-1.5 py-0.5 text-[10px] font-mono text-muted-foreground group-hover:hidden">
                    {env.variables.length}
                  </span>

                  <div className="hidden group-hover:flex items-center gap-0.5">
                    <button
                      type="button"
                      onClick={(e) => handleEdit(e, env)}
                      title="Edit Name/Description"
                      className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                    >
                      <Edit2 className="size-3" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => handleDuplicate(e, env.id)}
                      title="Duplicate Environment"
                      className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                    >
                      <Copy className="size-3" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => handleDelete(e, env.id, env.name)}
                      title="Delete Environment"
                      className="rounded p-1 text-muted-foreground hover:bg-red-500/10 hover:text-red-500"
                    >
                      <Trash2 className="size-3" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer info tip */}
      <div className="rounded-lg bg-muted/30 p-2.5 text-[11px] text-muted-foreground flex items-start gap-2">
        <Layers className="size-3.5 text-primary shrink-0 mt-0.5" />
        <span>
          Click the circle next to any environment to activate it across all requests.
        </span>
      </div>
    </div>
  );
}
