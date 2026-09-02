import { useState } from "react";
import {
  Eye,
  EyeOff,
  Copy,
  Check,
  X,
  Globe,
  Layers,
  Search,
  ExternalLink,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useEnvironmentsStore } from "../store/environments-store";

type EnvironmentQuickLookProps = {
  isOpen: boolean;
  onClose: () => void;
};

export function EnvironmentQuickLook({
  isOpen,
  onClose,
}: EnvironmentQuickLookProps) {
  const [search, setSearch] = useState("");
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const environments = useEnvironmentsStore((state) => state.environments);
  const globalVariables = useEnvironmentsStore((state) => state.globalVariables);
  const activeEnvironmentId = useEnvironmentsStore(
    (state) => state.activeEnvironmentId,
  );

  if (!isOpen) return null;

  const activeEnv =
    environments.find((e) => e.id === activeEnvironmentId) || null;

  function toggleReveal(key: string) {
    setRevealed((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function handleCopy(key: string, value: string) {
    navigator.clipboard.writeText(value);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  }

  // Filter environment variables
  const envVars = (activeEnv?.variables || []).filter((v) => {
    if (!v.enabled) return false;
    if (!search.trim()) return true;
    return (
      v.key.toLowerCase().includes(search.toLowerCase()) ||
      v.value.toLowerCase().includes(search.toLowerCase())
    );
  });

  // Filter global variables
  const globVars = globalVariables.filter((v) => {
    if (!v.enabled) return false;
    if (!search.trim()) return true;
    return (
      v.key.toLowerCase().includes(search.toLowerCase()) ||
      v.value.toLowerCase().includes(search.toLowerCase())
    );
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close Quick Look"
        onClick={onClose}
        className="fixed inset-0 bg-black/50 backdrop-blur-xs"
      />

      <div className="relative z-10 w-full max-w-lg rounded-xl border border-border bg-background shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Layers className="size-4 text-primary" />
            <h3 className="text-sm font-bold text-foreground">
              Active Environment Variables Quick Look
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Search */}
        <div className="p-3 border-b border-border bg-muted/20">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 size-3.5 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search active variables..."
              className="w-full rounded-md border border-border bg-background py-1.5 pl-8 pr-3 text-xs outline-none focus:border-primary"
            />
          </div>
        </div>

        {/* Content list */}
        <div className="p-4 space-y-4 overflow-y-auto flex-1">
          {/* Active Environment scope */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <Layers className="size-3 text-emerald-500" />
                <span>Environment: {activeEnv ? activeEnv.name : "No Environment Selected"}</span>
              </span>
              {activeEnv && (
                <span className="rounded bg-emerald-500/10 px-1.5 py-0.2 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                  {envVars.length} active
                </span>
              )}
            </div>

            {!activeEnv ? (
              <div className="rounded-lg border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
                No environment active. Select one in the topbar or Environments page.
              </div>
            ) : envVars.length === 0 ? (
              <div className="rounded-lg border border-border p-3 text-center text-xs text-muted-foreground">
                No active variables match your filter.
              </div>
            ) : (
              <div className="rounded-lg border border-border overflow-hidden divide-y divide-border">
                {envVars.map((v) => {
                  const isSec = Boolean(v.isSecret);
                  const isRev = Boolean(revealed[v.id]);

                  return (
                    <div
                      key={v.id}
                      className="flex items-center justify-between p-2.5 hover:bg-muted/30 transition-colors text-xs font-mono"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-primary font-semibold">{`{{${v.key}}}`}</span>
                        <span className="text-muted-foreground text-[10px] truncate max-w-[180px]">
                          {isSec && !isRev ? "••••••••" : v.value}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {isSec && (
                          <button
                            type="button"
                            onClick={() => toggleReveal(v.id)}
                            className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                          >
                            {isRev ? (
                              <EyeOff className="size-3.5" />
                            ) : (
                              <Eye className="size-3.5" />
                            )}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleCopy(v.key, v.value)}
                          className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                        >
                          {copiedKey === v.key ? (
                            <Check className="size-3.5 text-emerald-500" />
                          ) : (
                            <Copy className="size-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Global variables scope */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <Globe className="size-3 text-blue-500" />
                <span>Global Scope</span>
              </span>
              <span className="rounded bg-blue-500/10 px-1.5 py-0.2 text-[10px] font-semibold text-blue-600 dark:text-blue-400">
                {globVars.length} active
              </span>
            </div>

            {globVars.length === 0 ? (
              <div className="rounded-lg border border-border p-3 text-center text-xs text-muted-foreground">
                No active global variables.
              </div>
            ) : (
              <div className="rounded-lg border border-border overflow-hidden divide-y divide-border">
                {globVars.map((v) => {
                  const isSec = Boolean(v.isSecret);
                  const isRev = Boolean(revealed[v.id]);

                  return (
                    <div
                      key={v.id}
                      className="flex items-center justify-between p-2.5 hover:bg-muted/30 transition-colors text-xs font-mono"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-blue-600 dark:text-blue-400 font-semibold">{`{{${v.key}}}`}</span>
                        <span className="text-muted-foreground text-[10px] truncate max-w-[180px]">
                          {isSec && !isRev ? "••••••••" : v.value}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {isSec && (
                          <button
                            type="button"
                            onClick={() => toggleReveal(v.id)}
                            className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                          >
                            {isRev ? (
                              <EyeOff className="size-3.5" />
                            ) : (
                              <Eye className="size-3.5" />
                            )}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleCopy(v.key, v.value)}
                          className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                        >
                          {copiedKey === v.key ? (
                            <Check className="size-3.5 text-emerald-500" />
                          ) : (
                            <Copy className="size-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-border px-5 py-3 bg-muted/20 flex items-center justify-between">
          <Link
            to="/environments"
            onClick={onClose}
            className="flex items-center gap-1 text-xs text-primary font-medium hover:underline"
          >
            <span>Manage all environments</span>
            <ExternalLink className="size-3" />
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
