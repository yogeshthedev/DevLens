export const env = {
  apiName: (import.meta.env.VITE_API_NAME as string) || "DevLens",
  apiBaseUrl: (import.meta.env.VITE_API_BASE_URL as string) || "",
} as const;
