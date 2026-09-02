import type { Request, Response } from "express";
import axios, { type AxiosRequestConfig } from "axios";

export async function executeProxyRequest(
  req: Request,
  res: Response,
): Promise<void> {
  const startTime = Date.now();

  try {
    const { method, url, headers, params, body, timeout } = req.body;

    if (!url) {
      res
        .status(400)
        .json({ success: false, message: "Target URL is required" });
      return;
    }

    // Build headers map (sanitize hop-by-hop headers)
    const forwardHeaders: Record<string, string> = {};
    if (Array.isArray(headers)) {
      for (const h of headers) {
        if (h.enabled && h.key) {
          forwardHeaders[h.key] = h.value;
        }
      }
    } else if (headers && typeof headers === "object") {
      Object.assign(forwardHeaders, headers);
    }

    // Build query params
    const forwardParams: Record<string, string> = {};
    if (Array.isArray(params)) {
      for (const p of params) {
        if (p.enabled && p.key) {
          forwardParams[p.key] = p.value;
        }
      }
    } else if (params && typeof params === "object") {
      Object.assign(forwardParams, params);
    }

    // Prepare payload
    let dataPayload: unknown = undefined;
    if (body) {
      if (body.type === "json" && typeof body.content === "string") {
        try {
          dataPayload = JSON.parse(body.content);
        } catch {
          dataPayload = body.content;
        }
      } else if (body.type === "text" || body.type === "xml") {
        dataPayload = body.content;
      } else if (
        body.type === "x-www-form-urlencoded" &&
        Array.isArray(body.items)
      ) {
        const urlParams = new URLSearchParams();
        body.items.forEach(
          (item: { enabled?: boolean; key: string; value: string }) => {
            if (item.enabled && item.key) {
              urlParams.append(item.key, item.value);
            }
          },
        );
        dataPayload = urlParams.toString();
        forwardHeaders["Content-Type"] = "application/x-www-form-urlencoded";
      } else if (typeof body === "string") {
        dataPayload = body;
      }
    }

    const config: AxiosRequestConfig = {
      method: (method || "GET").toUpperCase(),
      url,
      headers: forwardHeaders,
      params: forwardParams,
      data: dataPayload,
      timeout: Number(timeout) || 30000,
      validateStatus: () => true, // Don't throw on 4xx/5xx so client receives accurate HTTP status
      transformResponse: [(data) => data], // Keep raw string to preserve format
    };

    const targetResponse = await axios(config);
    const duration = Date.now() - startTime;

    const responseData = targetResponse.data;
    const responseBody =
      typeof responseData === "string"
        ? responseData
        : JSON.stringify(responseData);

    const size = new Blob([responseBody]).size;

    // Convert axios response headers to clean object
    const resHeaders: Record<string, string> = {};
    if (targetResponse.headers) {
      Object.entries(targetResponse.headers).forEach(([k, v]) => {
        if (v !== undefined) {
          resHeaders[k] = Array.isArray(v) ? v.join(", ") : String(v);
        }
      });
    }

    res.status(200).json({
      success: true,
      status: targetResponse.status,
      statusText: targetResponse.statusText || "OK",
      headers: resHeaders,
      body: responseBody,
      duration,
      size,
      contentType: resHeaders["content-type"] || "text/plain",
    });
  } catch (error: unknown) {
    const duration = Date.now() - startTime;
    const axiosError = error as { message?: string; code?: string };

    res.status(502).json({
      success: false,
      status: 0,
      statusText: "Proxy Error",
      headers: {},
      body: "",
      error:
        axiosError.message ||
        axiosError.code ||
        "Failed to reach target server through proxy",
      duration,
      size: 0,
    });
  }
}
