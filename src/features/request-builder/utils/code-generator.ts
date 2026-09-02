import type { HttpRequest } from "../types";

export type CodeLanguage =
  | "curl"
  | "fetch"
  | "axios"
  | "python"
  | "node"
  | "go";

export function getFullUrl(request: HttpRequest): string {
  if (!request.url) return "https://api.example.com";
  try {
    const urlObj = new URL(request.url.startsWith("http") ? request.url : `https://${request.url}`);
    for (const p of request.params) {
      if (p.enabled && p.key) {
        urlObj.searchParams.set(p.key, p.value);
      }
    }
    return urlObj.toString();
  } catch {
    const search = request.params
      .filter((p) => p.enabled && p.key)
      .map((p) => `${encodeURIComponent(p.key)}=${encodeURIComponent(p.value)}`)
      .join("&");
    return search ? `${request.url}?${search}` : request.url;
  }
}

export function getResolvedHeaders(request: HttpRequest): Record<string, string> {
  const headers: Record<string, string> = {};

  for (const h of request.headers) {
    if (h.enabled && h.key) {
      headers[h.key] = h.value;
    }
  }

  // Auth headers
  if (request.auth.type === "bearer" && request.auth.token) {
    headers["Authorization"] = `Bearer ${request.auth.token}`;
  } else if (request.auth.type === "basic" && (request.auth.username || request.auth.password)) {
    const creds = btoa(`${request.auth.username}:${request.auth.password}`);
    headers["Authorization"] = `Basic ${creds}`;
  } else if (request.auth.type === "api-key" && request.auth.location === "header" && request.auth.key) {
    headers[request.auth.key] = request.auth.value;
  }

  // Content type
  if (request.body.type === "json" && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  } else if (request.body.type === "text" && !headers["Content-Type"]) {
    headers["Content-Type"] = "text/plain";
  } else if (request.body.type === "xml" && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/xml";
  } else if (request.body.type === "x-www-form-urlencoded" && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/x-www-form-urlencoded";
  }

  return headers;
}

export function getBodyString(request: HttpRequest): string | null {
  if (request.body.type === "json" || request.body.type === "text" || request.body.type === "xml") {
    return request.body.content || null;
  }
  if (request.body.type === "x-www-form-urlencoded") {
    return request.body.items
      .filter((i) => i.enabled && i.key)
      .map((i) => `${encodeURIComponent(i.key)}=${encodeURIComponent(i.value)}`)
      .join("&");
  }
  return null;
}

export function generateCodeSnippet(request: HttpRequest, lang: CodeLanguage): string {
  const fullUrl = getFullUrl(request);
  const headers = getResolvedHeaders(request);
  const body = getBodyString(request);
  const hasBody = Boolean(body && !["GET", "HEAD"].includes(request.method));

  switch (lang) {
    case "curl": {
      let cmd = `curl -X ${request.method} "${fullUrl}"`;
      for (const [k, v] of Object.entries(headers)) {
        cmd += ` \\\n  -H "${k}: ${v}"`;
      }
      if (hasBody && body) {
        cmd += ` \\\n  -d '${body.replace(/'/g, "'\\''")}'`;
      }
      return cmd;
    }

    case "fetch": {
      const options: Record<string, unknown> = {
        method: request.method,
      };
      if (Object.keys(headers).length > 0) {
        options.headers = headers;
      }
      if (hasBody && body) {
        options.body = request.body.type === "json" ? "JSON_BODY_PLACEHOLDER" : body;
      }

      let code = `const response = await fetch("${fullUrl}", ${JSON.stringify(options, null, 2)});\n`;
      if (request.body.type === "json" && hasBody && body) {
        code = code.replace('"JSON_BODY_PLACEHOLDER"', `JSON.stringify(${body.trim()})`);
      }
      code += `const data = await response.json();\nconsole.log(data);`;
      return code;
    }

    case "axios": {
      const config: Record<string, unknown> = {
        method: request.method.toLowerCase(),
        url: fullUrl,
      };
      if (Object.keys(headers).length > 0) {
        config.headers = headers;
      }
      if (hasBody && body) {
        config.data = request.body.type === "json" ? "JSON_DATA_PLACEHOLDER" : body;
      }

      let code = `import axios from "axios";\n\nconst response = await axios(${JSON.stringify(config, null, 2)});\nconsole.log(response.data);`;
      if (request.body.type === "json" && hasBody && body) {
        try {
          const parsed = JSON.parse(body);
          code = code.replace('"JSON_DATA_PLACEHOLDER"', JSON.stringify(parsed, null, 2).replace(/\n/g, "\n  "));
        } catch {
          code = code.replace('"JSON_DATA_PLACEHOLDER"', JSON.stringify(body));
        }
      }
      return code;
    }

    case "python": {
      let code = `import requests\n\nurl = "${fullUrl}"\n`;
      if (Object.keys(headers).length > 0) {
        code += `headers = ${JSON.stringify(headers, null, 4)}\n`;
      } else {
        code += `headers = {}\n`;
      }

      if (hasBody && body) {
        if (request.body.type === "json") {
          code += `payload = ${body}\n`;
          code += `response = requests.request("${request.method}", url, headers=headers, json=payload)\n`;
        } else {
          code += `payload = """${body}"""\n`;
          code += `response = requests.request("${request.method}", url, headers=headers, data=payload)\n`;
        }
      } else {
        code += `response = requests.request("${request.method}", url, headers=headers)\n`;
      }

      code += `\nprint(response.status_code)\nprint(response.text)`;
      return code;
    }

    case "node": {
      let code = `const http = require("https");\n\n`;
      code += `// Or using native Node 18+ fetch:\n`;
      code += `const res = await fetch("${fullUrl}", {\n`;
      code += `  method: "${request.method}",\n`;
      code += `  headers: ${JSON.stringify(headers, null, 4).replace(/\n/g, "\n  ")},\n`;
      if (hasBody && body) {
        code += `  body: ${JSON.stringify(body)},\n`;
      }
      code += `});\n\nconst body = await res.text();\nconsole.log(body);`;
      return code;
    }

    case "go": {
      let code = `package main\n\nimport (\n\t"fmt"\n\t"io"\n\t"net/http"\n`;
      if (hasBody && body) {
        code += `\t"strings"\n`;
      }
      code += `)\n\nfunc main() {\n\turl := "${fullUrl}"\n`;
      if (hasBody && body) {
        code += `\tbody := strings.NewReader(\`${body}\`)\n`;
        code += `\treq, err := http.NewRequest("${request.method}", url, body)\n`;
      } else {
        code += `\treq, err := http.NewRequest("${request.method}", url, nil)\n`;
      }
      code += `\tif err != nil {\n\t\tpanic(err)\n\t}\n\n`;
      for (const [k, v] of Object.entries(headers)) {
        code += `\treq.Header.Add("${k}", "${v}")\n`;
      }
      code += `\n\tres, err := http.DefaultClient.Do(req)\n\tif err != nil {\n\t\tpanic(err)\n\t}\n\tdefer res.Body.Close()\n\n`;
      code += `\tresBody, _ := io.ReadAll(res.Body)\n\tfmt.Println(res.Status)\n\tfmt.Println(string(resBody))\n}`;
      return code;
    }

    default:
      return "";
  }
}
