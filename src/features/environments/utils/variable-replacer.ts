import type { HttpRequest } from "../../request-builder/types";

/**
 * Replaces all occurrences of `{{variableName}}` or `{{ variableName }}`
 * with corresponding values from the variables map.
 */
export function interpolateVariables(
  text: string,
  variables: Record<string, string>,
): string {
  if (!text) return "";
  return text.replace(/\{\{\s*([\w.-]+)\s*\}\}/g, (match, varName) => {
    if (Object.prototype.hasOwnProperty.call(variables, varName)) {
      return variables[varName];
    }
    return match; // Keep unresolved variables intact
  });
}

/**
 * Extracts all unique `{{variableName}}` tokens found in the text.
 */
export function extractVariableNames(text: string): string[] {
  if (!text) return [];
  const matches = text.match(/\{\{\s*([\w.-]+)\s*\}\}/g);
  if (!matches) return [];
  const uniqueNames = new Set<string>();
  for (const match of matches) {
    const varName = match.replace(/[{}]/g, "").trim();
    if (varName) {
      uniqueNames.add(varName);
    }
  }
  return Array.from(uniqueNames);
}

/**
 * Recursively creates a copy of the HttpRequest with all variable tokens resolved
 * against the provided active variable map.
 */
export function interpolateRequest(
  request: HttpRequest,
  variables: Record<string, string>,
): HttpRequest {
  const cloned: HttpRequest = JSON.parse(JSON.stringify(request));

  // 1. Interpolate URL
  cloned.url = interpolateVariables(cloned.url, variables);

  // 2. Interpolate Query Params
  cloned.params = cloned.params.map((param) => ({
    ...param,
    key: interpolateVariables(param.key, variables),
    value: interpolateVariables(param.value, variables),
  }));

  // 3. Interpolate Headers
  cloned.headers = cloned.headers.map((header) => ({
    ...header,
    key: interpolateVariables(header.key, variables),
    value: interpolateVariables(header.value, variables),
  }));

  // 4. Interpolate Auth
  if (cloned.auth.type === "bearer" && cloned.auth.token) {
    cloned.auth.token = interpolateVariables(cloned.auth.token, variables);
  } else if (cloned.auth.type === "basic") {
    cloned.auth.username = interpolateVariables(cloned.auth.username, variables);
    cloned.auth.password = interpolateVariables(cloned.auth.password, variables);
  } else if (cloned.auth.type === "api-key") {
    cloned.auth.key = interpolateVariables(cloned.auth.key, variables);
    cloned.auth.value = interpolateVariables(cloned.auth.value, variables);
  }

  // 5. Interpolate Body
  if (
    cloned.body.type === "json" ||
    cloned.body.type === "text" ||
    cloned.body.type === "xml"
  ) {
    cloned.body.content = interpolateVariables(cloned.body.content, variables);
  } else if (cloned.body.type === "form-data") {
    cloned.body.items = cloned.body.items.map((item) => ({
      ...item,
      key: interpolateVariables(item.key, variables),
      value: interpolateVariables(item.value, variables),
    }));
  } else if (cloned.body.type === "x-www-form-urlencoded") {
    cloned.body.items = cloned.body.items.map((item) => ({
      ...item,
      key: interpolateVariables(item.key, variables),
      value: interpolateVariables(item.value, variables),
    }));
  }

  return cloned;
}
