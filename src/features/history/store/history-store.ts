import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { HistoryEntry } from "../types";
import { apiRequest } from "../../../services/api-client";

type HistoryStore = {
  entries: HistoryEntry[];
  addEntry: (entry: Omit<HistoryEntry, "id" | "timestamp">) => HistoryEntry;
  deleteEntry: (id: string) => void;
  clearHistory: () => void;
  toggleStar: (id: string) => void;
  exportHistoryJson: () => string;
};

const MAX_HISTORY_ITEMS = 200;

export const useHistoryStore = create<HistoryStore>()(
  persist(
    (set, get) => ({
      entries: [],

      addEntry: (entryData) => {
        const newEntry: HistoryEntry = {
          ...entryData,
          id: crypto.randomUUID(),
          timestamp: Date.now(),
        };

        const updated = [
          newEntry,
          ...get().entries.slice(0, MAX_HISTORY_ITEMS - 1),
        ];
        set({ entries: updated });

        // Sync with MongoDB if authenticated
        const token = localStorage.getItem("devlens_auth_token");
        if (token) {
          apiRequest("/history", {
            method: "POST",
            body: JSON.stringify({
              request: newEntry.request,
              status: newEntry.status,
              statusText: newEntry.response?.statusText || "",
              duration: newEntry.duration,
              size: newEntry.size,
              isStarred: Boolean(newEntry.isStarred),
              executedAt: new Date(newEntry.timestamp).toISOString(),
              clientGeneratedId: newEntry.id,
            }),
          }).catch(() => {});
        }

        return newEntry;
      },

      deleteEntry: (id) => {
        set((state) => ({
          entries: state.entries.filter((item) => item.id !== id),
        }));
      },

      clearHistory: () => {
        set({ entries: [] });
        const token = localStorage.getItem("devlens_auth_token");
        if (token) {
          apiRequest("/history", { method: "DELETE" }).catch(() => {});
        }
      },

      toggleStar: (id) => {
        set((state) => ({
          entries: state.entries.map((item) =>
            item.id === id ? { ...item, isStarred: !item.isStarred } : item,
          ),
        }));
      },

      exportHistoryJson: () => {
        const { entries } = get();
        return JSON.stringify(entries, null, 2);
      },
    }),
    {
      name: "devlens-history-store",
    },
  ),
);
