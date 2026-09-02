export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatDuration(ms: number): string {
  if (ms < 1) return "< 1 ms";
  if (ms < 1000) return `${Math.round(ms)} ms`;
  return `${(ms / 1000).toFixed(2)} s`;
}

export function getStatusBadge(status: number): {
  bg: string;
  text: string;
  border: string;
  category: string;
} {
  if (status >= 200 && status < 300) {
    return {
      bg: "bg-emerald-500/10",
      text: "text-emerald-600 dark:text-emerald-400",
      border: "border-emerald-500/30",
      category: "Success",
    };
  }
  if (status >= 300 && status < 400) {
    return {
      bg: "bg-blue-500/10",
      text: "text-blue-600 dark:text-blue-400",
      border: "border-blue-500/30",
      category: "Redirection",
    };
  }
  if (status >= 400 && status < 500) {
    return {
      bg: "bg-amber-500/10",
      text: "text-amber-600 dark:text-amber-400",
      border: "border-amber-500/30",
      category: "Client Error",
    };
  }
  if (status >= 500) {
    return {
      bg: "bg-rose-500/10",
      text: "text-rose-600 dark:text-rose-400",
      border: "border-rose-500/30",
      category: "Server Error",
    };
  }
  return {
    bg: "bg-zinc-500/10",
    text: "text-zinc-600 dark:text-zinc-400",
    border: "border-zinc-500/30",
    category: "Informational",
  };
}

export function formatJson(raw: string): { formatted: string; isValid: boolean; error?: string } {
  if (!raw.trim()) {
    return { formatted: "", isValid: true };
  }
  try {
    const parsed = JSON.parse(raw);
    return {
      formatted: JSON.stringify(parsed, null, 2),
      isValid: true,
    };
  } catch (err) {
    return {
      formatted: raw,
      isValid: false,
      error: err instanceof Error ? err.message : "Invalid JSON",
    };
  }
}

export function minifyJson(raw: string): string {
  try {
    const parsed = JSON.parse(raw);
    return JSON.stringify(parsed);
  } catch {
    return raw;
  }
}
