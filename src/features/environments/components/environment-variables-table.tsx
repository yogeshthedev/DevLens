import { useState } from "react";
import {
  Plus,
  Trash2,
  Eye,
  EyeOff,
  Copy,
  Check,
  Shield,
  Search,
} from "lucide-react";
import type { EnvironmentVariable } from "../types";

type EnvironmentVariablesTableProps = {
  variables: EnvironmentVariable[];
  onAddVariable: () => void;
  onUpdateVariable: (
    varId: string,
    updates: Partial<EnvironmentVariable>,
  ) => void;
  onRemoveVariable: (varId: string) => void;
  onToggleVariable: (varId: string) => void;
  isGlobal?: boolean;
};

export function EnvironmentVariablesTable({
  variables,
  onAddVariable,
  onUpdateVariable,
  onRemoveVariable,
  onToggleVariable,
  isGlobal = false,
}: EnvironmentVariablesTableProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [revealedSecrets, setRevealedSecrets] = useState<Record<string, boolean>>({});
  const [copiedVarId, setCopiedVarId] = useState<string | null>(null);

  function toggleReveal(id: string) {
    setRevealedSecrets((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function handleCopy(id: string, value: string) {
    navigator.clipboard.writeText(value);
    setCopiedVarId(id);
    setTimeout(() => setCopiedVarId(null), 1200);
  }

  const filteredVariables = variables.filter((v) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      v.key.toLowerCase().includes(q) ||
      v.value.toLowerCase().includes(q) ||
      (v.description && v.description.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-3">
      {/* Search & Counter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-2.5 top-2.5 size-3.5 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter variables..."
            className="w-full rounded-md border border-border bg-background py-1.5 pl-8 pr-3 text-xs outline-none focus:border-primary"
          />
        </div>

        <button
          type="button"
          onClick={onAddVariable}
          className="flex items-center gap-1.5 rounded-md bg-foreground px-3 py-1.5 text-xs font-semibold text-background hover:opacity-90 transition-opacity self-start sm:self-auto"
        >
          <Plus className="size-3.5" />
          <span>Add Variable</span>
        </button>
      </div>

      {/* Variables Table */}
      <div className="rounded-lg border border-border bg-background overflow-hidden">
        {variables.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 px-4 text-center">
            <Shield className="size-7 text-muted-foreground/40 mb-2" />
            <p className="text-xs font-semibold text-foreground">No variables added yet</p>
            <p className="text-[11px] text-muted-foreground max-w-xs mt-0.5 mb-3">
              {isGlobal
                ? "Global variables are automatically available in all requests."
                : "Add key-value variables to reuse in URLs, headers, and bodies with {{variable_name}}."}
            </p>
            <button
              type="button"
              onClick={onAddVariable}
              className="flex items-center gap-1 rounded-md bg-muted px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted/80"
            >
              <Plus className="size-3.5" />
              <span>Add First Variable</span>
            </button>
          </div>
        ) : filteredVariables.length === 0 ? (
          <div className="py-6 text-center text-xs text-muted-foreground">
            No variables match "{searchQuery}".
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-border bg-muted/30 font-medium text-muted-foreground">
                  <th className="w-8 px-3 py-2 text-center"></th>
                  <th className="w-48 px-3 py-2 font-medium text-foreground">Variable</th>
                  <th className="px-3 py-2 font-medium text-foreground">Value</th>
                  <th className="w-24 px-3 py-2 text-center font-medium text-foreground">Type</th>
                  <th className="w-44 px-3 py-2 font-medium text-foreground">Description</th>
                  <th className="w-10 px-3 py-2 text-center"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredVariables.map((v) => {
                  const isRevealed = Boolean(revealedSecrets[v.id]);
                  const isSecret = Boolean(v.isSecret);

                  return (
                    <tr
                      key={v.id}
                      className={`group hover:bg-muted/20 transition-colors ${
                        !v.enabled ? "opacity-50" : ""
                      }`}
                    >
                      {/* Checkbox */}
                      <td className="px-3 py-2 text-center">
                        <input
                          type="checkbox"
                          checked={v.enabled}
                          onChange={() => onToggleVariable(v.id)}
                          className="rounded border-border accent-primary cursor-pointer size-3.5"
                        />
                      </td>

                      {/* Key */}
                      <td className="px-3 py-1.5">
                        <input
                          type="text"
                          value={v.key}
                          onChange={(e) =>
                            onUpdateVariable(v.id, { key: e.target.value })
                          }
                          placeholder="variable_name"
                          className="w-full rounded border border-transparent bg-transparent px-2 py-1 font-mono text-xs font-semibold text-foreground outline-none hover:border-border focus:border-primary focus:bg-background transition-colors"
                        />
                      </td>

                      {/* Value */}
                      <td className="px-3 py-1.5">
                        <div className="relative flex items-center">
                          <input
                            type={isSecret && !isRevealed ? "password" : "text"}
                            value={v.value}
                            onChange={(e) =>
                              onUpdateVariable(v.id, { value: e.target.value })
                            }
                            placeholder="value"
                            className="w-full rounded border border-transparent bg-transparent py-1 pl-2 pr-14 font-mono text-xs text-foreground outline-none hover:border-border focus:border-primary focus:bg-background transition-colors"
                          />

                          <div className="absolute right-1 flex items-center gap-0.5">
                            {isSecret && (
                              <button
                                type="button"
                                onClick={() => toggleReveal(v.id)}
                                title={isRevealed ? "Hide value" : "Reveal value"}
                                className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                              >
                                {isRevealed ? (
                                  <EyeOff className="size-3.5" />
                                ) : (
                                  <Eye className="size-3.5" />
                                )}
                              </button>
                            )}

                            {v.value && (
                              <button
                                type="button"
                                onClick={() => handleCopy(v.id, v.value)}
                                title="Copy Value"
                                className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                              >
                                {copiedVarId === v.id ? (
                                  <Check className="size-3.5 text-emerald-500" />
                                ) : (
                                  <Copy className="size-3.5" />
                                )}
                              </button>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Type Toggle */}
                      <td className="px-3 py-1.5 text-center">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateVariable(v.id, { isSecret: !v.isSecret })
                          }
                          className={`rounded-full px-2 py-0.5 text-[10px] font-medium transition-colors ${
                            v.isSecret
                              ? "bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30"
                              : "bg-muted text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          {v.isSecret ? "Secret" : "Default"}
                        </button>
                      </td>

                      {/* Description */}
                      <td className="px-3 py-1.5">
                        <input
                          type="text"
                          value={v.description || ""}
                          onChange={(e) =>
                            onUpdateVariable(v.id, { description: e.target.value })
                          }
                          placeholder="Notes"
                          className="w-full rounded border border-transparent bg-transparent px-2 py-1 text-xs text-muted-foreground outline-none hover:border-border focus:border-primary focus:bg-background transition-colors"
                        />
                      </td>

                      {/* Actions */}
                      <td className="px-3 py-1.5 text-center">
                        <button
                          type="button"
                          onClick={() => onRemoveVariable(v.id)}
                          aria-label="Delete variable"
                          className="rounded p-1 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors opacity-40 group-hover:opacity-100"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
