import type { JsonStats, JsonPreset } from "../types";

export function calculateJsonStats(rawJson: string): JsonStats {
  if (!rawJson.trim()) {
    return {
      isValid: false,
      sizeBytes: 0,
      keyCount: 0,
      depth: 0,
      rootType: "empty",
      error: "JSON input is empty",
    };
  }

  const sizeBytes = new Blob([rawJson]).size;

  try {
    const parsed = JSON.parse(rawJson);

    let keyCount = 0;
    let maxDepth = 1;

    function traverse(val: unknown, currentDepth: number) {
      if (currentDepth > maxDepth) {
        maxDepth = currentDepth;
      }

      if (val !== null && typeof val === "object") {
        if (Array.isArray(val)) {
          for (const item of val) {
            traverse(item, currentDepth + 1);
          }
        } else {
          const keys = Object.keys(val as Record<string, unknown>);
          keyCount += keys.length;
          for (const k of keys) {
            traverse((val as Record<string, unknown>)[k], currentDepth + 1);
          }
        }
      }
    }

    traverse(parsed, 1);

    const rootType = Array.isArray(parsed)
      ? "array"
      : typeof parsed === "object" && parsed !== null
        ? "object"
        : "primitive";

    return {
      isValid: true,
      sizeBytes,
      keyCount,
      depth: maxDepth,
      rootType,
      error: null,
    };
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : "Invalid JSON";

    // Attempt to extract position/line from error message
    let errorLine: number | undefined;
    let errorColumn: number | undefined;
    const posMatch = errorMsg.match(/position\s+(\d+)/i);
    if (posMatch && posMatch[1]) {
      const pos = parseInt(posMatch[1], 10);
      const lines = rawJson.slice(0, pos).split("\n");
      errorLine = lines.length;
      errorColumn = lines[lines.length - 1].length + 1;
    }

    return {
      isValid: false,
      sizeBytes,
      keyCount: 0,
      depth: 0,
      rootType: "empty",
      error: errorMsg,
      errorLine,
      errorColumn,
    };
  }
}

export function formatJson(rawJson: string, indent: number = 2): string {
  try {
    const parsed = JSON.parse(rawJson);
    return JSON.stringify(parsed, null, indent);
  } catch {
    return rawJson;
  }
}

export function minifyJson(rawJson: string): string {
  try {
    const parsed = JSON.parse(rawJson);
    return JSON.stringify(parsed);
  } catch {
    return rawJson;
  }
}

export function sortJsonKeys(rawJson: string): string {
  try {
    const parsed = JSON.parse(rawJson);

    function sortObject(item: unknown): unknown {
      if (item === null || typeof item !== "object") {
        return item;
      }
      if (Array.isArray(item)) {
        return item.map(sortObject);
      }
      const sortedObj: Record<string, unknown> = {};
      const keys = Object.keys(item as Record<string, unknown>).sort();
      for (const k of keys) {
        sortedObj[k] = sortObject((item as Record<string, unknown>)[k]);
      }
      return sortedObj;
    }

    const sorted = sortObject(parsed);
    return JSON.stringify(sorted, null, 2);
  } catch {
    return rawJson;
  }
}

export function generateJsonSchema(value: unknown): Record<string, unknown> {
  if (value === null) {
    return { type: "null" };
  }

  const type = typeof value;

  if (type === "string") {
    return { type: "string" };
  }

  if (type === "number") {
    return { type: Number.isInteger(value) ? "integer" : "number" };
  }

  if (type === "boolean") {
    return { type: "boolean" };
  }

  if (Array.isArray(value)) {
    if (value.length === 0) {
      return { type: "array", items: {} };
    }
    return {
      type: "array",
      items: generateJsonSchema(value[0]),
    };
  }

  if (type === "object") {
    const properties: Record<string, unknown> = {};
    const required: string[] = [];
    const obj = value as Record<string, unknown>;

    for (const key of Object.keys(obj)) {
      properties[key] = generateJsonSchema(obj[key]);
      required.push(key);
    }

    return {
      type: "object",
      required,
      properties,
    };
  }

  return { type: "any" };
}

export const SAMPLE_JSON_PRESETS: JsonPreset[] = [];
