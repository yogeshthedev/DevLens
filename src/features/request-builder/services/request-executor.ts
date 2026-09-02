import type { HttpRequest, RequestResponse } from "../types";
import { interpolateRequest } from "../../environments/utils/variable-replacer";
import { useEnvironmentsStore } from "../../environments/store/environments-store";

function buildRequestUrl(request: HttpRequest): URL {
  const rawUrl = request.url.trim();
  const validUrl =
    rawUrl.startsWith("http://") || rawUrl.startsWith("https://")
      ? rawUrl
      : `https://${rawUrl}`;

  const url = new URL(validUrl);

  for (const param of request.params) {
    if (!param.enabled || !param.key) {
      continue;
    }
    url.searchParams.set(param.key, param.value);
  }

  return url;
}

function buildHeaders(request: HttpRequest): Headers {
  const headers = new Headers();

  for (const header of request.headers) {
    if (!header.enabled || !header.key) {
      continue;
    }
    headers.set(header.key, header.value);
  }

  return headers;
}

function applyAuth(
  headers: Headers,
  url: URL,
  auth: HttpRequest["auth"],
): void {
  switch (auth.type) {
    case "none":
      return;

    case "bearer":
      if (auth.token) {
        headers.set("Authorization", `Bearer ${auth.token}`);
      }
      return;

    case "basic": {
      const credentials = btoa(`${auth.username}:${auth.password}`);
      headers.set("Authorization", `Basic ${credentials}`);
      return;
    }

    case "api-key":
      if (auth.location === "header" && auth.key) {
        headers.set(auth.key, auth.value);
      } else if (auth.key) {
        url.searchParams.set(auth.key, auth.value);
      }
      return;

    default:
      return;
  }
}

function applyBodyAndHeaders(
  headers: Headers,
  body: HttpRequest["body"],
  method: HttpRequest["method"],
): BodyInit | undefined {
  if (body.type === "none" || method === "GET" || method === "HEAD") {
    return undefined;
  }

  if (body.type === "json") {
    if (!headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
    return body.content;
  }

  if (body.type === "text") {
    if (!headers.has("Content-Type")) {
      headers.set("Content-Type", "text/plain");
    }
    return body.content;
  }

  if (body.type === "xml") {
    if (!headers.has("Content-Type")) {
      headers.set("Content-Type", "application/xml");
    }
    return body.content;
  }

  if (body.type === "x-www-form-urlencoded") {
    if (!headers.has("Content-Type")) {
      headers.set("Content-Type", "application/x-www-form-urlencoded");
    }
    const searchParams = new URLSearchParams();
    for (const item of body.items) {
      if (item.enabled && item.key) {
        searchParams.append(item.key, item.value);
      }
    }
    return searchParams.toString();
  }

  if (body.type === "form-data") {
    const formData = new FormData();
    for (const item of body.items) {
      if (item.enabled && item.key) {
        formData.append(item.key, item.value);
      }
    }
    headers.delete("Content-Type");
    return formData;
  }

  return undefined;
}

/**
 * Executes an HTTP request with intelligent Node.js CORS proxy fallback
 */
export async function executeRequest(
  request: HttpRequest,
  customVariables?: Record<string, string>,
): Promise<RequestResponse> {
  const activeVars =
    customVariables || useEnvironmentsStore.getState().getActiveVariables();
  const resolvedRequest = interpolateRequest(request, activeVars);

  if (!resolvedRequest.url.trim()) {
    throw new Error("URL is required to send request");
  }

  const startTime = performance.now();

  try {
    const url = buildRequestUrl(resolvedRequest);
    const headers = buildHeaders(resolvedRequest);

    applyAuth(headers, url, resolvedRequest.auth);

    const requestBody = applyBodyAndHeaders(
      headers,
      resolvedRequest.body,
      resolvedRequest.method,
    );

    const response = await fetch(url.toString(), {
      method: request.method,
      headers,
      body: requestBody,
    });

    const body = await response.text();
    const duration = performance.now() - startTime;

    const responseHeaders: Record<string, string> = {};
    response.headers.forEach((value, key) => {
      responseHeaders[key] = value;
    });

    const contentLengthHeader = response.headers.get("content-length");
    const size = contentLengthHeader
      ? parseInt(contentLengthHeader, 10) || new Blob([body]).size
      : new Blob([body]).size;

    const contentType = response.headers.get("content-type") || "";

    return {
      status: response.status,
      statusText:
        response.statusText || (response.status === 200 ? "OK" : ""),
      headers: responseHeaders,
      body,
      duration,
      size,
      contentType,
    };
  } catch {
    // If direct browser fetch fails (e.g. CORS block), try Node.js backend proxy
    try {
      const proxyApiUrl =
        import.meta.env.VITE_API_URL || "http://localhost:5000/api";

      const proxyRes = await fetch(`${proxyApiUrl}/proxy`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          method: resolvedRequest.method,
          url: resolvedRequest.url,
          headers: resolvedRequest.headers,
          params: resolvedRequest.params,
          body: resolvedRequest.body,
        }),
      });

      if (proxyRes.ok) {
        const data = await proxyRes.json();
        return {
          status: data.status,
          statusText: data.statusText || "OK (via Proxy)",
          headers: data.headers || {},
          body: data.body || "",
          duration: data.duration || performance.now() - startTime,
          size: data.size || 0,
          contentType: data.contentType || "text/plain",
        };
      }
    } catch {
      // Backend not running or proxy unreachable
    }

    throw new Error(
      "Failed to fetch response. If requesting a local server or 3rd-party API without CORS, start the DevLens backend (npm run server:dev).",
    );
  }
}
