import { useState } from "react";
import { AlertCircle, Check, Copy, Sparkles, Trash2, Plus } from "lucide-react";
import { useRequestStore } from "../store/request-store";
import { formatJson, minifyJson } from "../utils/formatters";

export function BodyEditor() {
  const body = useRequestStore((state) => state.request.body);
  const setBody = useRequestStore((state) => state.setBody);

  const addFormDataItem = useRequestStore((state) => state.addFormDataItem);
  const updateFormDataItem = useRequestStore((state) => state.updateFormDataItem);
  const removeFormDataItem = useRequestStore((state) => state.removeFormDataItem);
  const toggleFormDataItem = useRequestStore((state) => state.toggleFormDataItem);

  const addUrlEncodedItem = useRequestStore((state) => state.addUrlEncodedItem);
  const updateUrlEncodedItem = useRequestStore((state) => state.updateUrlEncodedItem);
  const removeUrlEncodedItem = useRequestStore((state) => state.removeUrlEncodedItem);
  const toggleUrlEncodedItem = useRequestStore((state) => state.toggleUrlEncodedItem);

  const [jsonError, setJsonError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  function handlePrettifyJson() {
    if (body.type !== "json") return;
    const res = formatJson(body.content);
    if (res.isValid) {
      setBody({ type: "json", content: res.formatted });
      setJsonError(null);
    } else {
      setJsonError(res.error || "Invalid JSON format");
    }
  }

  function handleMinifyJson() {
    if (body.type !== "json") return;
    const minified = minifyJson(body.content);
    setBody({ type: "json", content: minified });
  }

  async function handleCopyContent(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  }

  return (
    <div className="space-y-4">
      {/* Body Type Selector Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
        <div className="flex items-center gap-1 overflow-x-auto">
          {[
            { type: "none", label: "None" },
            { type: "json", label: "JSON" },
            { type: "form-data", label: "Form Data" },
            { type: "x-www-form-urlencoded", label: "x-www-form-urlencoded" },
            { type: "text", label: "Raw Text" },
            { type: "xml", label: "XML" },
          ].map((item) => {
            const isSelected = body.type === item.type;
            return (
              <button
                key={item.type}
                type="button"
                onClick={() => {
                  setJsonError(null);
                  if (item.type === "none") {
                    setBody({ type: "none" });
                  } else if (item.type === "json") {
                    setBody({
                      type: "json",
                      content:
                        body.type === "json" || body.type === "text" || body.type === "xml"
                          ? body.content
                          : '{\n  "key": "value"\n}',
                    });
                  } else if (item.type === "form-data") {
                    setBody({
                      type: "form-data",
                      items: body.type === "form-data" ? body.items : [],
                    });
                  } else if (item.type === "x-www-form-urlencoded") {
                    setBody({
                      type: "x-www-form-urlencoded",
                      items: body.type === "x-www-form-urlencoded" ? body.items : [],
                    });
                  } else if (item.type === "text") {
                    setBody({
                      type: "text",
                      content:
                        body.type === "json" || body.type === "text" || body.type === "xml"
                          ? body.content
                          : "",
                    });
                  } else if (item.type === "xml") {
                    setBody({
                      type: "xml",
                      content:
                        body.type === "json" || body.type === "text" || body.type === "xml"
                          ? body.content
                          : '<root>\n  <item>value</item>\n</root>',
                    });
                  }
                }}
                className={[
                  "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                  isSelected
                    ? "bg-foreground text-background font-semibold"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                ].join(" ")}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* JSON Actions */}
        {body.type === "json" && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handlePrettifyJson}
              className="flex items-center gap-1 rounded-md border border-border px-2 py-1 text-[11px] font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            >
              <Sparkles className="size-3 text-amber-500" />
              <span>Prettify</span>
            </button>

            <button
              type="button"
              onClick={handleMinifyJson}
              className="rounded-md border border-border px-2 py-1 text-[11px] font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            >
              Minify
            </button>

            <button
              type="button"
              onClick={() => handleCopyContent(body.content)}
              className="flex items-center gap-1 rounded-md border border-border px-2 py-1 text-[11px] font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            >
              {copied ? <Check className="size-3 text-emerald-500" /> : <Copy className="size-3" />}
              <span>{copied ? "Copied" : "Copy"}</span>
            </button>
          </div>
        )}
      </div>

      {/* None Message */}
      {body.type === "none" && (
        <div className="rounded-lg border border-dashed border-border py-12 text-center">
          <p className="text-xs text-muted-foreground">This request does not have a body.</p>
        </div>
      )}

      {/* JSON Editor */}
      {body.type === "json" && (
        <div className="space-y-2">
          <div className="relative">
            <textarea
              value={body.content}
              onChange={(e) => {
                setBody({ ...body, content: e.target.value });
                if (jsonError) setJsonError(null);
              }}
              placeholder='{\n  "name": "DevLens",\n  "version": "1.0"\n}'
              className="min-h-[220px] w-full resize-y rounded-lg border border-border bg-muted/20 p-3 font-mono text-xs text-foreground outline-none focus:border-primary/60 focus:ring-1 focus:ring-primary/60 leading-relaxed"
            />
          </div>
          {jsonError && (
            <div className="flex items-center gap-1.5 text-xs text-destructive">
              <AlertCircle className="size-3.5 shrink-0" />
              <span>{jsonError}</span>
            </div>
          )}
        </div>
      )}

      {/* Raw Text & XML Editor */}
      {(body.type === "text" || body.type === "xml") && (
        <textarea
          value={body.content}
          onChange={(e) => setBody({ ...body, content: e.target.value })}
          placeholder={body.type === "xml" ? "<xml>\n  <data>value</data>\n</xml>" : "Enter plain text payload..."}
          className="min-h-[220px] w-full resize-y rounded-lg border border-border bg-muted/20 p-3 font-mono text-xs text-foreground outline-none focus:border-primary/60 focus:ring-1 focus:ring-primary/60 leading-relaxed"
        />
      )}

      {/* Form Data Table */}
      {body.type === "form-data" && (
        <div className="space-y-3">
          {body.items.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border py-8 text-center">
              <p className="text-xs text-muted-foreground">No form-data fields added.</p>
              <button
                type="button"
                onClick={addFormDataItem}
                className="mt-2 text-xs font-semibold text-primary underline"
              >
                Add Field
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="grid grid-cols-[24px_1fr_1fr_90px_32px] gap-2 px-1 text-[11px] font-semibold text-muted-foreground">
                <span />
                <span>KEY</span>
                <span>VALUE</span>
                <span>TYPE</span>
                <span />
              </div>
              {body.items.map((item) => (
                <div key={item.id} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={item.enabled}
                    onChange={() => toggleFormDataItem(item.id)}
                    className="accent-primary"
                  />
                  <input
                    type="text"
                    value={item.key}
                    onChange={(e) => updateFormDataItem(item.id, "key", e.target.value)}
                    placeholder="Key"
                    className="flex-1 rounded-md border border-border bg-background px-2.5 py-1.5 font-mono text-xs outline-none focus:border-primary/60"
                  />
                  <input
                    type="text"
                    value={item.value}
                    onChange={(e) => updateFormDataItem(item.id, "value", e.target.value)}
                    placeholder={item.type === "file" ? "File path / name" : "Value"}
                    className="flex-1 rounded-md border border-border bg-background px-2.5 py-1.5 font-mono text-xs outline-none focus:border-primary/60"
                  />
                  <select
                    value={item.type}
                    onChange={(e) => updateFormDataItem(item.id, "type", e.target.value)}
                    className="rounded-md border border-border bg-background px-2 py-1.5 text-xs outline-none"
                  >
                    <option value="text">Text</option>
                    <option value="file">File</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => removeFormDataItem(item.id)}
                    aria-label={`Remove form data item ${item.key || "field"}`}
                    className="p-1 text-muted-foreground hover:text-destructive rounded"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
          <button
            type="button"
            onClick={addFormDataItem}
            className="flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <Plus className="size-3.5" />
            <span>Add field</span>
          </button>
        </div>
      )}

      {/* x-www-form-urlencoded Table */}
      {body.type === "x-www-form-urlencoded" && (
        <div className="space-y-3">
          {body.items.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border py-8 text-center">
              <p className="text-xs text-muted-foreground">No URL-encoded fields added.</p>
              <button
                type="button"
                onClick={addUrlEncodedItem}
                className="mt-2 text-xs font-semibold text-primary underline"
              >
                Add Field
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="grid grid-cols-[24px_1fr_1fr_32px] gap-2 px-1 text-[11px] font-semibold text-muted-foreground">
                <span />
                <span>KEY</span>
                <span>VALUE</span>
                <span />
              </div>
              {body.items.map((item) => (
                <div key={item.id} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={item.enabled}
                    onChange={() => toggleUrlEncodedItem(item.id)}
                    className="accent-primary"
                  />
                  <input
                    type="text"
                    value={item.key}
                    onChange={(e) => updateUrlEncodedItem(item.id, "key", e.target.value)}
                    placeholder="Key"
                    className="flex-1 rounded-md border border-border bg-background px-2.5 py-1.5 font-mono text-xs outline-none focus:border-primary/60"
                  />
                  <input
                    type="text"
                    value={item.value}
                    onChange={(e) => updateUrlEncodedItem(item.id, "value", e.target.value)}
                    placeholder="Value"
                    className="flex-1 rounded-md border border-border bg-background px-2.5 py-1.5 font-mono text-xs outline-none focus:border-primary/60"
                  />
                  <button
                    type="button"
                    onClick={() => removeUrlEncodedItem(item.id)}
                    aria-label={`Remove url encoded item ${item.key || "field"}`}
                    className="p-1 text-muted-foreground hover:text-destructive rounded"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
          <button
            type="button"
            onClick={addUrlEncodedItem}
            className="flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <Plus className="size-3.5" />
            <span>Add field</span>
          </button>
        </div>
      )}
    </div>
  );
}
