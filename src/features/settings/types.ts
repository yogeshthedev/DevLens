export type ThemeMode = "light" | "dark" | "system";

export type LayoutDensity = "compact" | "comfortable";

export type DefaultHeaderItem = {
  id: string;
  key: string;
  value: string;
  enabled: boolean;
};

export type AppSettings = {
  theme: ThemeMode;
  density: LayoutDensity;
  requestTimeoutMs: number;
  followRedirects: boolean;
  validateCertificates: boolean;
  defaultHeaders: DefaultHeaderItem[];
  autoSaveTabs: boolean;
  historyLimit: number;
};
