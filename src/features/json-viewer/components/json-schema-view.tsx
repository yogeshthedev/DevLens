import { useState, useMemo } from "react";
import { Copy, Check, Download, ShieldCheck, FileJson } from "lucide-react";
import { generateJsonSchema } from "../utils/json-helpers";

type JsonSchemaViewProps = {
  data: unknown;
  isValid: boolean;
};

export function JsonSchemaView({ data, isValid }: JsonSchemaViewProps) {
  const [copied, setCopied] = useState(false);

  const schemaString = useMemo(() => {
    if (!isValid || data === undefined) return "";
    const schema = {
      $schema: "http://json-schema.org/draft-07/schema#",
      title: "Generated Schema",
      description: "Auto-generated from DevLens JSON Viewer",
      ...generateJsonSchema(data),
    };
    return JSON.stringify(schema, null, 2);
  }, [data, isValid]);

  function handleCopy() {
    navigator.clipboard.writeText(schemaString);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  }

  function handleDownload() {
    const blob = new Blob([schemaString], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "schema.json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  if (!isValid) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-background p-12 text-center text-muted-foreground">
        <FileJson className="size-8 mx-auto mb-2 opacity-50" />
        <p className="text-xs font-semibold text-foreground">Valid JSON required</p>
        <p className="text-[11px] text-muted-foreground mt-0.5">
          Please provide valid JSON in the editor to generate a schema definition.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Schema Header Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShieldCheck className="size-4 text-emerald-500" />
          <span className="text-xs font-semibold text-foreground">
            JSON Schema (Draft-07)
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleDownload}
            className="flex items-center gap-1 rounded-md border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <Download className="size-3" />
            <span>Download Schema</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center gap-1 rounded-md border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-muted transition-colors"
          >
            {copied ? (
              <Check className="size-3 text-emerald-500" />
            ) : (
              <Copy className="size-3" />
            )}
            <span>Copy Schema</span>
          </button>
        </div>
      </div>

      {/* Schema Output View */}
      <div className="rounded-xl border border-border bg-background p-4 overflow-x-auto shadow-2xs font-mono text-xs text-foreground min-h-[380px]">
        <pre>{schemaString}</pre>
      </div>
    </div>
  );
}
