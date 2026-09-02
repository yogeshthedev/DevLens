import { Plus, Trash2 } from "lucide-react";
import { useRequestStore } from "../store/request-store";

export function HeadersEditor() {
  const headers = useRequestStore((state) => state.request.headers);
  const addHeader = useRequestStore((state) => state.addHeader);
  const updateHeader = useRequestStore((state) => state.updateHeader);
  const removeHeader = useRequestStore((state) => state.removeHeader);
  const toggleHeader = useRequestStore((state) => state.toggleHeader);

  return (
    <div className="space-y-3">
      {headers.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border py-10 text-center">
          <p className="text-xs text-muted-foreground">No request headers added.</p>
          <button
            type="button"
            onClick={addHeader}
            className="mt-2 text-xs font-semibold text-primary underline"
          >
            Add Request Header
          </button>
        </div>
      ) : (
        <div className="rounded-lg border border-border bg-background overflow-hidden">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-border bg-muted/30 font-medium text-muted-foreground">
                <th className="w-8 px-3 py-2 text-center"></th>
                <th className="w-1/2 px-3 py-2 font-medium text-foreground">Header Key</th>
                <th className="w-1/2 px-3 py-2 font-medium text-foreground">Header Value</th>
                <th className="w-10 px-3 py-2 text-center"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {headers.map((header) => (
                <tr
                  key={header.id}
                  className={`group hover:bg-muted/20 ${
                    !header.enabled ? "opacity-50" : ""
                  }`}
                >
                  <td className="px-3 py-2 text-center">
                    <input
                      type="checkbox"
                      checked={header.enabled}
                      onChange={() => toggleHeader(header.id)}
                      className="rounded border-border accent-primary cursor-pointer size-3.5"
                    />
                  </td>
                  <td className="px-3 py-1.5">
                    <input
                      type="text"
                      value={header.key}
                      onChange={(e) =>
                        updateHeader(header.id, "key", e.target.value)
                      }
                      placeholder="e.g. Content-Type, Authorization"
                      className="w-full rounded border border-transparent bg-transparent px-2 py-1 font-mono text-xs text-foreground outline-none hover:border-border focus:border-primary focus:bg-background"
                    />
                  </td>
                  <td className="px-3 py-1.5">
                    <input
                      type="text"
                      value={header.value}
                      onChange={(e) =>
                        updateHeader(header.id, "value", e.target.value)
                      }
                      placeholder="value"
                      className="w-full rounded border border-transparent bg-transparent px-2 py-1 font-mono text-xs text-foreground outline-none hover:border-border focus:border-primary focus:bg-background"
                    />
                  </td>
                  <td className="px-3 py-1.5 text-center">
                    <button
                      type="button"
                      onClick={() => removeHeader(header.id)}
                      aria-label="Remove header"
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
        onClick={addHeader}
        className="flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
      >
        <Plus className="size-3.5" />
        <span>Add header</span>
      </button>
    </div>
  );
}
