const apiBaseUrl = import.meta.env.VITE_API_BASE_URL as string;

if (!apiBaseUrl) {
  throw new Error(
    "VITE_API_BASE_URL is not defined in the environment variables.",
  );
}

export const env = {
  apiName: import.meta.env.VITE_API_NAME || "DevLens",
  apiBaseUrl: apiBaseUrl,
} as const;
