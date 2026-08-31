import type { QueryParam } from "../types";

type ParamsEditorProps = {
  params: QueryParam[];
  onAdd: () => void;
  onUpdate: (
    id: string,
    field: "key" | "value",
    value: string,
  ) => void;
  onRemove: (id: string) => void;
  onToggle: (id: string) => void;
};

export function ParamsEditor({
  params,
  onAdd,
  onUpdate,
  onRemove,
  onToggle,
}: ParamsEditorProps) {
  return (
    <div className="space-y-3">
      {params.length === 0 ? (
        <div className="rounded-md border border-dashed border-border p-8 text-center">
          <p className="text-sm text-muted-foreground">
            No query parameters.
          </p>

          <button
            type="button"
            onClick={onAdd}
            className="mt-3 text-sm font-medium underline"
          >
            Add parameter
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {params.map((param) => (
            <div
              key={param.id}
              className="flex items-center gap-2"
            >
              <input
                type="checkbox"
                checked={param.enabled}
                onChange={() => onToggle(param.id)}
              />

              <input
                value={param.key}
                onChange={(event) =>
                  onUpdate(
                    param.id,
                    "key",
                    event.target.value,
                  )
                }
                placeholder="Key"
                className="min-w-0 flex-1 rounded-md border border-border bg-background px-3 py-2 text-sm outline-none"
              />

              <input
                value={param.value}
                onChange={(event) =>
                  onUpdate(
                    param.id,
                    "value",
                    event.target.value,
                  )
                }
                placeholder="Value"
                className="min-w-0 flex-1 rounded-md border border-border bg-background px-3 py-2 text-sm outline-none"
              />

              <button
                type="button"
                onClick={() => onRemove(param.id)}
                aria-label={`Remove ${param.key || "parameter"}`}
                className="px-2 text-sm text-muted-foreground hover:text-foreground"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      {params.length > 0 && (
        <button
          type="button"
          onClick={onAdd}
          className="text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          + Add parameter
        </button>
      )}
    </div>
  );
}