import type { JsonStats, JsonPreset } from "../types";

export function calculateJsonStats(rawJson: string): JsonStats {
  if (!rawJson || !rawJson.trim()) {
    return {
      isValid: false,
      sizeBytes: 0,
      keyCount: 0,
      depth: 0,
      rootType: "empty",
      error: "JSON input is empty",
    };
  }

  // Fast byte length calculation
  const sizeBytes = typeof TextEncoder !== "undefined"
    ? new TextEncoder().encode(rawJson).length
    : rawJson.length;

  try {
    const parsed = JSON.parse(rawJson);

    let keyCount = 0;
    let maxDepth = 1;
    let iterations = 0;
    const MAX_SAFE_ITERATIONS = 50000;

    function traverse(val: unknown, currentDepth: number) {
      if (iterations++ > MAX_SAFE_ITERATIONS) return;

      if (currentDepth > maxDepth) {
        maxDepth = currentDepth;
      }

      if (val !== null && typeof val === "object") {
        if (Array.isArray(val)) {
          for (let i = 0; i < val.length; i++) {
            traverse(val[i], currentDepth + 1);
          }
        } else {
          const keys = Object.keys(val as Record<string, unknown>);
          keyCount += keys.length;
          for (let i = 0; i < keys.length; i++) {
            traverse((val as Record<string, unknown>)[keys[i]], currentDepth + 1);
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
      for (let i = 0; i < keys.length; i++) {
        const k = keys[i];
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
