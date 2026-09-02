import { Plus, Trash2 } from "lucide-react";
import { useRequestStore } from "../store/request-store";

export function ParamsEditor() {
  const params = useRequestStore((state) => state.request.params);
  const addParam = useRequestStore((state) => state.addParam);
  const updateParam = useRequestStore((state) => state.updateParam);
  const removeParam = useRequestStore((state) => state.removeParam);
  const toggleParam = useRequestStore((state) => state.toggleParam);

  return (
    <div className="space-y-3">
      {params.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border py-10 text-center">
          <p className="text-xs text-muted-foreground">No query parameters added.</p>
          <button
            type="button"
            onClick={addParam}
            className="mt-2 text-xs font-semibold text-primary underline"
          >
            Add Query Parameter
          </button>
        </div>
      ) : (
        <div className="rounded-lg border border-border bg-background overflow-hidden">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-border bg-muted/30 font-medium text-muted-foreground">
                <th className="w-8 px-3 py-2 text-center"></th>
                <th className="w-1/2 px-3 py-2 font-medium text-foreground">Query Key</th>
                <th className="w-1/2 px-3 py-2 font-medium text-foreground">Value</th>
                <th className="w-10 px-3 py-2 text-center"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {params.map((param) => (
                <tr
                  key={param.id}
                  className={`group hover:bg-muted/20 ${
                    !param.enabled ? "opacity-50" : ""
                  }`}
                >
                  <td className="px-3 py-2 text-center">
                    <input
                      type="checkbox"
                      checked={param.enabled}
                      onChange={() => toggleParam(param.id)}
                      className="rounded border-border accent-primary cursor-pointer size-3.5"
                    />
                  </td>
                  <td className="px-3 py-1.5">
                    <input
                      type="text"
                      value={param.key}
                      onChange={(e) =>
                        updateParam(param.id, "key", e.target.value)
                      }
                      placeholder="e.g. limit, page, sort"
                      className="w-full rounded border border-transparent bg-transparent px-2 py-1 font-mono text-xs text-foreground outline-none hover:border-border focus:border-primary focus:bg-background"
                    />
                  </td>
                  <td className="px-3 py-1.5">
                    <input
                      type="text"
                      value={param.value}
                      onChange={(e) =>
                        updateParam(param.id, "value", e.target.value)
                      }
                      placeholder="value"
                      className="w-full rounded border border-transparent bg-transparent px-2 py-1 font-mono text-xs text-foreground outline-none hover:border-border focus:border-primary focus:bg-background"
                    />
                  </td>
                  <td className="px-3 py-1.5 text-center">
                    <button
                      type="button"
                      onClick={() => removeParam(param.id)}
                      aria-label="Remove parameter"
                      className="rounded p-1 text-muted-foreground hover:text-destructive hover:bg-destructive/10 opacity-40 group-hover:opacity-100"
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

      <button
        type="button"
        onClick={addParam}
        className="flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
      >
        <Plus className="size-3.5" />
        <span>Add parameter</span>
      </button>
    </div>
  );
}
