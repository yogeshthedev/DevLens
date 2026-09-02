import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AppSettings, DefaultHeaderItem, LayoutDensity, ThemeMode } from "../types";

type SettingsStore = AppSettings & {
  setTheme: (theme: ThemeMode) => void;
  setDensity: (density: LayoutDensity) => void;
  setRequestTimeoutMs: (timeout: number) => void;
  setFollowRedirects: (follow: boolean) => void;
  setValidateCertificates: (validate: boolean) => void;
  setAutoSaveTabs: (autoSave: boolean) => void;
  setHistoryLimit: (limit: number) => void;

  // Default Headers actions
  addDefaultHeader: () => void;
  updateDefaultHeader: (
    id: string,
    updates: Partial<DefaultHeaderItem>,
  ) => void;
  removeDefaultHeader: (id: string) => void;
  toggleDefaultHeader: (id: string) => void;

  resetToDefaults: () => void;
};

const defaultSettings: AppSettings = {
  theme: "dark",
  density: "comfortable",
  requestTimeoutMs: 30000,
  followRedirects: true,
  validateCertificates: true,
  defaultHeaders: [],
  autoSaveTabs: true,
  historyLimit: 200,
};

function applyDensity(density: LayoutDensity) {
  if (typeof document !== "undefined") {
    document.documentElement.setAttribute("data-density", density);
    document.documentElement.classList.toggle("density-compact", density === "compact");
  }
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      ...defaultSettings,

      setTheme: (theme) => set({ theme }),
      setDensity: (density) => {
        applyDensity(density);
        set({ density });
      },
      setRequestTimeoutMs: (requestTimeoutMs) => set({ requestTimeoutMs }),
      setFollowRedirects: (followRedirects) => set({ followRedirects }),
      setValidateCertificates: (validateCertificates) =>
        set({ validateCertificates }),
      setAutoSaveTabs: (autoSaveTabs) => set({ autoSaveTabs }),
      setHistoryLimit: (historyLimit) => set({ historyLimit }),

      addDefaultHeader: () => {
        const newHeader: DefaultHeaderItem = {
          id: crypto.randomUUID(),
          key: "",
          value: "",
          enabled: true,
        };
        set((state) => ({
          defaultHeaders: [...state.defaultHeaders, newHeader],
        }));
      },

      updateDefaultHeader: (id, updates) => {
        set((state) => ({
          defaultHeaders: state.defaultHeaders.map((h) =>
            h.id === id ? { ...h, ...updates } : h,
          ),
        }));
      },

      removeDefaultHeader: (id) => {
        set((state) => ({
          defaultHeaders: state.defaultHeaders.filter((h) => h.id !== id),
        }));
      },

      toggleDefaultHeader: (id) => {
        set((state) => ({
          defaultHeaders: state.defaultHeaders.map((h) =>
            h.id === id ? { ...h, enabled: !h.enabled } : h,
          ),
        }));
      },

      resetToDefaults: () => {
        applyDensity(defaultSettings.density);
        set({ ...defaultSettings });
      },
    }),
    {
      name: "devlens-settings-store",
      onRehydrateStorage: () => (state) => {
        if (state) {
          applyDensity(state.density);
        }
      },
    },
  ),
);
