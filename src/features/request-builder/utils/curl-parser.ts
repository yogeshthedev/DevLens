import type { AuthConfig, HttpMethod, HttpRequest, QueryParam, RequestHeader } from "../types";

export function parseCurlCommand(rawCurl: string): Partial<HttpRequest> | null {
  const trimmed = rawCurl.trim();
  if (!trimmed) return null;

  // Remove leading 'curl' and normalize newlines/backslashes
  const command = trimmed
    .replace(/^curl\s+/i, "")
    .replace(/\\\r?\n/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  let method: HttpMethod = "GET";
  let url = "";
  const headers: RequestHeader[] = [];
  const params: QueryParam[] = [];
  let auth: AuthConfig = { type: "none" };
  let bodyContent = "";
  let bodyType: "none" | "json" | "text" = "none";

  // Regex tokenization for arguments with quotes
  const regex = /(?:--[a-zA-Z0-9-]+|-[a-zA-Z0-9])(?:\s+(?:"(?:\\"|[^"])*"|'(?:\\'|[^'])*'|[^\s]+))?|"(?:\\"|[^"])*"|'(?:\\'|[^'])*'|[^\s]+/g;
  const tokens: string[] = [];
  let match: RegExpExecArray | null;

  while ((match = regex.exec(command)) !== null) {
    tokens.push(match[0]);
  }

  function cleanQuote(str: string): string {
    if (!str) return "";
    if (
      (str.startsWith('"') && str.endsWith('"')) ||
      (str.startsWith("'") && str.endsWith("'"))
    ) {
      return str.slice(1, -1);
    }
    return str;
  }

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];

    // Method flag
    if (token === "-X" || token === "--request") {
      const next = tokens[++i];
      if (next) {
        const m = cleanQuote(next).toUpperCase();
        if (["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"].includes(m)) {
          method = m as HttpMethod;
        }
      }
      continue;
    }

    // Header flag
    if (token === "-H" || token === "--header") {
      const next = tokens[++i];
      if (next) {
        const headerStr = cleanQuote(next);
        const colonIdx = headerStr.indexOf(":");
        if (colonIdx > 0) {
          const key = headerStr.slice(0, colonIdx).trim();
          const value = headerStr.slice(colonIdx + 1).trim();

          if (key.toLowerCase() === "authorization" && value.toLowerCase().startsWith("bearer ")) {
            auth = {
              type: "bearer",
              token: value.slice(7).trim(),
            };
          } else if (key.toLowerCase() === "authorization" && value.toLowerCase().startsWith("basic ")) {
            try {
              const decoded = atob(value.slice(6).trim());
              const [username, ...pw] = decoded.split(":");
              auth = {
                type: "basic",
                username: username || "",
                password: pw.join(":") || "",
              };
            } catch {
              headers.push({
                id: crypto.randomUUID(),
                key,
                value,
                enabled: true,
              });
            }
          } else {
            headers.push({
              id: crypto.randomUUID(),
              key,
              value,
              enabled: true,
            });
          }
        }
      }
      continue;
    }

    // Basic Auth flag
    if (token === "-u" || token === "--user") {
      const next = tokens[++i];
      if (next) {
        const authStr = cleanQuote(next);
        const [username, ...passwordParts] = authStr.split(":");
        auth = {
          type: "basic",
          username: username || "",
          password: passwordParts.join(":") || "",
        };
      }
      continue;
    }

    // Body data flags
    if (
      token === "-d" ||
      token === "--data" ||
      token === "--data-raw" ||
      token === "--data-binary" ||
      token === "--data-urlencode"
    ) {
      const next = tokens[++i];
      if (next) {
        bodyContent = cleanQuote(next);
        if (method === "GET") {
          method = "POST";
        }
        try {
          JSON.parse(bodyContent);
          bodyType = "json";
        } catch {
          bodyType = "text";
        }
      }
      continue;
    }

    // URL token (non-flag token starting with http or not starting with -)
    if (!token.startsWith("-") && !url) {
      const cleanUrl = cleanQuote(token);
      if (cleanUrl.startsWith("http://") || cleanUrl.startsWith("https://") || cleanUrl.includes(".")) {
        url = cleanUrl;
      }
    }
  }

  // Parse query parameters from URL if present
  if (url) {
    try {
      const parsedUrl = new URL(url.startsWith("http") ? url : `https://${url}`);
      parsedUrl.searchParams.forEach((value, key) => {
        params.push({
          id: crypto.randomUUID(),
          key,
          value,
          enabled: true,
        });
      });
      // Store clean base URL without duplicate query params
      url = `${parsedUrl.origin}${parsedUrl.pathname}`;
    } catch {
      // Keep raw url if invalid URL constructor
    }
  }

  return {
    method,
    url,
    headers,
    params,
    auth,
    body:
      bodyType === "json"
        ? { type: "json", content: bodyContent }
        : bodyType === "text"
          ? { type: "text", content: bodyContent }
          : { type: "none" },
  };
}
