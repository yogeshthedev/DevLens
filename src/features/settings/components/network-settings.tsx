import { Plus, Trash2, Globe, Shield, RefreshCw, Clock } from "lucide-react";
import { useSettingsStore } from "../store/settings-store";

export function NetworkSettings() {
  const requestTimeoutMs = useSettingsStore((state) => state.requestTimeoutMs);
  const setRequestTimeoutMs = useSettingsStore(
    (state) => state.setRequestTimeoutMs,
  );
  const followRedirects = useSettingsStore((state) => state.followRedirects);
  const setFollowRedirects = useSettingsStore(
    (state) => state.setFollowRedirects,
  );
  const defaultHeaders = useSettingsStore((state) => state.defaultHeaders);
  const addDefaultHeader = useSettingsStore((state) => state.addDefaultHeader);
  const updateDefaultHeader = useSettingsStore(
    (state) => state.updateDefaultHeader,
  );
  const removeDefaultHeader = useSettingsStore(
    (state) => state.removeDefaultHeader,
  );
  const toggleDefaultHeader = useSettingsStore(
    (state) => state.toggleDefaultHeader,
  );

  return (
    <div className="space-y-6">
      {/* Card 1: Network & Proxy */}
      <div className="rounded-2xl border border-border bg-card/60 p-5 sm:p-6 shadow-2xs space-y-5">
        <div>
          <h2 className="text-sm font-bold text-foreground">Network & Proxy</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Configure request timeouts, redirect resolution, and CORS proxy routing.
          </p>
        </div>

        <div className="divide-y divide-border/60">
          {/* CORS Proxy Status */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-4 first:pt-0">
            <div className="flex items-start gap-2.5">
              <Shield className="size-4 text-emerald-500 mt-0.5 shrink-0" />
              <div>
                <span className="block text-xs font-semibold text-foreground">
                  CORS Bypass Proxy
                </span>
                <span className="block text-xs text-muted-foreground">
                  Requests blocked by browser CORS automatically fallback to local proxy server.
                </span>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 self-start sm:self-auto shrink-0 font-mono">
              <span className="size-1.5 rounded-full bg-emerald-500"></span>
              Active (Port 5000)
            </span>
          </div>

          {/* Request Timeout */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-4">
            <div className="flex items-start gap-2.5">
              <Clock className="size-4 text-muted-foreground mt-0.5 shrink-0" />
              <div>
                <span className="block text-xs font-semibold text-foreground">
                  Request Timeout
                </span>
                <span className="block text-xs text-muted-foreground">
                  Abort hanging HTTP connections after specified duration.
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
              <input
                type="number"
                min={1000}
                max={120000}
                step={1000}
                value={requestTimeoutMs}
                onChange={(e) => setRequestTimeoutMs(Number(e.target.value))}
                className="w-24 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-mono font-semibold text-foreground outline-none focus:border-primary shadow-2xs"
              />
              <span className="text-xs text-muted-foreground font-mono">ms</span>
            </div>
          </div>

          {/* Follow Redirects */}
          <div className="flex items-center justify-between gap-3 py-4 last:pb-0">
            <div className="flex items-start gap-2.5">
              <RefreshCw className="size-4 text-muted-foreground mt-0.5 shrink-0" />
              <div>
                <span className="block text-xs font-semibold text-foreground">
                  Follow HTTP Redirects
                </span>
                <span className="block text-xs text-muted-foreground">
                  Automatically follow 301, 302, 307, and 308 redirect location headers.
                </span>
              </div>
            </div>

            <label className="relative inline-flex items-center cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={followRedirects}
                onChange={(e) => setFollowRedirects(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-10 h-5.5 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-foreground after:rounded-full after:h-4.5 after:w-4.5 after:transition-all peer-checked:bg-primary border border-border"></div>
            </label>
          </div>
        </div>
      </div>

      {/* Card 2: Global Request Headers */}
      <div className="rounded-2xl border border-border bg-card/60 p-5 sm:p-6 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
              <Globe className="size-4 text-primary" />
              <span>Global Request Headers</span>
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Headers defined here are automatically injected into all outgoing HTTP requests.
            </p>
          </div>

          <button
            type="button"
            onClick={addDefaultHeader}
            className="flex items-center gap-1.5 self-start sm:self-auto rounded-lg bg-foreground px-3.5 py-1.5 text-xs font-semibold text-background hover:opacity-90 transition-opacity shadow-2xs"
          >
            <Plus className="size-3.5" />
            <span>Add Header</span>
          </button>
        </div>

        {defaultHeaders.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border py-8 text-center text-xs text-muted-foreground">
            No default headers configured. Click &quot;Add Header&quot; to inject global headers.
          </div>
        ) : (
          <div className="rounded-xl border border-border bg-background overflow-hidden">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-border bg-muted/30 text-muted-foreground">
                  <th className="w-10 px-3 py-2 text-center"></th>
                  <th className="w-1/3 px-3 py-2 font-semibold text-foreground">Header Key</th>
                  <th className="px-3 py-2 font-semibold text-foreground">Default Value</th>
                  <th className="w-10 px-3 py-2 text-center"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {defaultHeaders.map((header) => (
                  <tr
                    key={header.id}
                    className={`group hover:bg-muted/20 transition-colors ${
                      !header.enabled ? "opacity-50" : ""
                    }`}
                  >
                    <td className="px-3 py-2 text-center">
                      <input
                        type="checkbox"
                        checked={header.enabled}
                        onChange={() => toggleDefaultHeader(header.id)}
                        className="rounded border-border accent-primary cursor-pointer size-3.5"
                      />
                    </td>
                    <td className="px-3 py-1.5">
                      <input
                        type="text"
                        value={header.key}
                        onChange={(e) =>
                          updateDefaultHeader(header.id, { key: e.target.value })
                        }
                        placeholder="Header-Name"
                        className="w-full rounded-md border border-transparent bg-transparent px-2.5 py-1 font-mono text-xs text-foreground outline-none hover:border-border focus:border-primary focus:bg-background"
                      />
                    </td>
                    <td className="px-3 py-1.5">
                      <input
                        type="text"
                        value={header.value}
                        onChange={(e) =>
                          updateDefaultHeader(header.id, { value: e.target.value })
                        }
                        placeholder="Header Value"
                        className="w-full rounded-md border border-transparent bg-transparent px-2.5 py-1 font-mono text-xs text-foreground outline-none hover:border-border focus:border-primary focus:bg-background"
                      />
                    </td>
                    <td className="px-3 py-1.5 text-center">
                      <button
                        type="button"
                        onClick={() => removeDefaultHeader(header.id)}
                        className="rounded p-1 text-muted-foreground hover:text-destructive hover:bg-destructive/10 opacity-40 group-hover:opacity-100 transition-all"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
