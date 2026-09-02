import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  AuthConfig,
  FormDataItem,
  HttpMethod,
  HttpRequest,
  KeyValueField,
  RequestBody,
  RequestExecutionState,
  RequestTab,
  UrlEncodedItem,
} from "../types";
import { executeRequest } from "../services/request-executor";
import { useHistoryStore } from "../../history/store/history-store";

export type WorkspaceTab = {
  id: string;
  name: string;
  request: HttpRequest;
  activeTab: RequestTab;
  execution: RequestExecutionState;
};

export const defaultInitialRequest: HttpRequest = {
  method: "GET",
  url: "",
  params: [],
  headers: [],
  body: {
    type: "none",
  },
  auth: {
    type: "none",
  },
};

const initialTabId = "tab-default-1";

const initialDefaultTab: WorkspaceTab = {
  id: initialTabId,
  name: "New Request",
  request: defaultInitialRequest,
  activeTab: "params",
  execution: {
    status: "idle",
    response: null,
    error: null,
  },
};

type RequestStore = {
  tabs: WorkspaceTab[];
  activeTabId: string;

  // Active Tab Derived State
  request: HttpRequest;
  activeTab: RequestTab;
  execution: RequestExecutionState;

  // Tab operations
  createTab: (initial?: Partial<HttpRequest>, name?: string) => string;
  closeTab: (tabId: string) => void;
  closeOtherTabs: (tabId: string) => void;
  duplicateTab: (tabId: string) => void;
  setActiveTabId: (tabId: string) => void;
  renameTab: (tabId: string, name: string) => void;

  // Request actions on active tab
  sendRequest: () => Promise<void>;
  resetRequest: () => void;
  clearResponse: () => void;
  loadRequest: (request: Partial<HttpRequest>, name?: string) => void;

  setMethod: (method: HttpMethod) => void;
  setUrl: (url: string) => void;
  setBody: (body: RequestBody) => void;
  setAuth: (auth: AuthConfig) => void;

  addParam: () => void;
  updateParam: (id: string, field: KeyValueField, value: string) => void;
  removeParam: (id: string) => void;
  toggleParam: (id: string) => void;

  addHeader: () => void;
  updateHeader: (id: string, field: KeyValueField, value: string) => void;
  removeHeader: (id: string) => void;
  toggleHeader: (id: string) => void;

  addFormDataItem: () => void;
  updateFormDataItem: (id: string, field: "key" | "value" | "type", value: string) => void;
  removeFormDataItem: (id: string) => void;
  toggleFormDataItem: (id: string) => void;

  addUrlEncodedItem: () => void;
  updateUrlEncodedItem: (id: string, field: KeyValueField, value: string) => void;
  removeUrlEncodedItem: (id: string) => void;
  toggleUrlEncodedItem: (id: string) => void;

  setActiveTab: (tab: RequestTab) => void;
  setExecution: (execution: RequestExecutionState) => void;
};

function helperGetTabTitle(request: HttpRequest, fallback?: string): string {
  if (fallback) return fallback;
  if (!request.url) return "New Request";
  try {
    const urlObj = new URL(request.url.startsWith("http") ? request.url : `https://${request.url}`);
    const pathname = urlObj.pathname === "/" ? urlObj.hostname : urlObj.pathname;
    return `${request.method} ${pathname}`;
  } catch {
    return `${request.method} ${request.url.slice(0, 20)}`;
  }
}

export const useRequestStore = create<RequestStore>()(
  persist(
    (set, get) => ({
      tabs: [initialDefaultTab],
      activeTabId: initialTabId,

      request: initialDefaultTab.request,
      activeTab: initialDefaultTab.activeTab,
      execution: initialDefaultTab.execution,

      createTab: (initialReq, name) => {
        const newReq: HttpRequest = {
          ...defaultInitialRequest,
          url: "",
          ...initialReq,
        };
        const newId = `tab-${crypto.randomUUID()}`;
        const newTab: WorkspaceTab = {
          id: newId,
          name: name || helperGetTabTitle(newReq, "Untitled Request"),
          request: newReq,
          activeTab: "params",
          execution: {
            status: "idle",
            response: null,
            error: null,
          },
        };

        set((state) => ({
          tabs: [...state.tabs, newTab],
          activeTabId: newId,
          request: newTab.request,
          activeTab: newTab.activeTab,
          execution: newTab.execution,
        }));

        return newId;
      },

      closeTab: (tabIdToClose) => {
        const { tabs, activeTabId } = get();
        if (tabs.length <= 1) {
          // Reset the single tab instead of closing
          const resetTab: WorkspaceTab = {
            id: initialTabId,
            name: "New Request",
            request: { ...defaultInitialRequest, url: "" },
            activeTab: "params",
            execution: { status: "idle", response: null, error: null },
          };
          set({
            tabs: [resetTab],
            activeTabId: resetTab.id,
            request: resetTab.request,
            activeTab: resetTab.activeTab,
            execution: resetTab.execution,
          });
          return;
        }

        const remainingTabs = tabs.filter((t) => t.id !== tabIdToClose);
        let nextActiveId = activeTabId;

        if (activeTabId === tabIdToClose) {
          const closedIndex = tabs.findIndex((t) => t.id === tabIdToClose);
          const nextIndex = Math.max(0, closedIndex - 1);
          nextActiveId = remainingTabs[nextIndex].id;
        }

        const nextActiveTab = remainingTabs.find((t) => t.id === nextActiveId) || remainingTabs[0];

        set({
          tabs: remainingTabs,
          activeTabId: nextActiveTab.id,
          request: nextActiveTab.request,
          activeTab: nextActiveTab.activeTab,
          execution: nextActiveTab.execution,
        });
      },

      closeOtherTabs: (keepTabId) => {
        const { tabs } = get();
        const tabToKeep = tabs.find((t) => t.id === keepTabId);
        if (!tabToKeep) return;

        set({
          tabs: [tabToKeep],
          activeTabId: tabToKeep.id,
          request: tabToKeep.request,
          activeTab: tabToKeep.activeTab,
          execution: tabToKeep.execution,
        });
      },

      duplicateTab: (tabId) => {
        const { tabs } = get();
        const original = tabs.find((t) => t.id === tabId);
        if (!original) return;

        const newId = `tab-${crypto.randomUUID()}`;
        const newTab: WorkspaceTab = {
          ...original,
          id: newId,
          name: `${original.name} (Copy)`,
          request: JSON.parse(JSON.stringify(original.request)),
          execution: { status: "idle", response: null, error: null },
        };

        const originalIndex = tabs.findIndex((t) => t.id === tabId);
        const updatedTabs = [...tabs];
        updatedTabs.splice(originalIndex + 1, 0, newTab);

        set({
          tabs: updatedTabs,
          activeTabId: newId,
          request: newTab.request,
          activeTab: newTab.activeTab,
          execution: newTab.execution,
        });
      },

      setActiveTabId: (id) => {
        const { tabs } = get();
        const found = tabs.find((t) => t.id === id);
        if (!found) return;

        set({
          activeTabId: id,
          request: found.request,
          activeTab: found.activeTab,
          execution: found.execution,
        });
      },

      renameTab: (tabId, name) => {
        set((state) => ({
          tabs: state.tabs.map((t) => (t.id === tabId ? { ...t, name } : t)),
        }));
      },

      sendRequest: async () => {
        const state = get();
        const activeTabId = state.activeTabId;
        const currentReq = state.request;

        const loadingExecution: RequestExecutionState = {
          status: "loading",
          response: null,
          error: null,
        };

        // Update active tab and synced state to loading
        set((prev) => ({
          execution: loadingExecution,
          tabs: prev.tabs.map((t) =>
            t.id === activeTabId ? { ...t, execution: loadingExecution } : t,
          ),
        }));

        try {
          const response = await executeRequest(currentReq);
          const successExecution: RequestExecutionState = {
            status: "success",
            response,
            error: null,
          };

          // Update active tab & state
          set((prev) => ({
            execution: successExecution,
            tabs: prev.tabs.map((t) =>
              t.id === activeTabId
                ? {
                    ...t,
                    execution: successExecution,
                    name: helperGetTabTitle(currentReq, t.name.startsWith("Untitled") ? undefined : t.name),
                  }
                : t,
            ),
          }));

          // Automatically log to History Store!
          useHistoryStore.getState().addEntry({
            request: JSON.parse(JSON.stringify(currentReq)),
            response: JSON.parse(JSON.stringify(response)),
            error: null,
            status: response.status,
            duration: response.duration,
            size: response.size,
          });
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "Request failed to execute.";
          const errorExecution: RequestExecutionState = {
            status: "error",
            response: null,
            error: errorMessage,
          };

          set((prev) => ({
            execution: errorExecution,
            tabs: prev.tabs.map((t) =>
              t.id === activeTabId ? { ...t, execution: errorExecution } : t,
            ),
          }));

          // Log failed request to History Store too!
          useHistoryStore.getState().addEntry({
            request: JSON.parse(JSON.stringify(currentReq)),
            response: null,
            error: errorMessage,
            status: 0,
            duration: 0,
            size: 0,
          });
        }
      },

      resetRequest: () => {
        const { activeTabId } = get();
        const resetReq: HttpRequest = {
          method: "GET",
          url: "",
          params: [],
          headers: [],
          body: { type: "none" },
          auth: { type: "none" },
        };
        const resetExec: RequestExecutionState = {
          status: "idle",
          response: null,
          error: null,
        };

        set((state) => ({
          request: resetReq,
          execution: resetExec,
          tabs: state.tabs.map((t) =>
            t.id === activeTabId
              ? { ...t, name: "New Request", request: resetReq, execution: resetExec }
              : t,
          ),
        }));
      },

      clearResponse: () => {
        const { activeTabId } = get();
        const idleExec: RequestExecutionState = {
          status: "idle",
          response: null,
          error: null,
        };

        set((state) => ({
          execution: idleExec,
          tabs: state.tabs.map((t) =>
            t.id === activeTabId ? { ...t, execution: idleExec } : t,
          ),
        }));
      },

      loadRequest: (newReq, customName) => {
        const { activeTabId, request } = get();
        const mergedReq: HttpRequest = {
          ...request,
          ...newReq,
        };
        const tabTitle = customName || helperGetTabTitle(mergedReq);

        set((state) => ({
          request: mergedReq,
          tabs: state.tabs.map((t) =>
            t.id === activeTabId
              ? { ...t, name: tabTitle, request: mergedReq }
              : t,
          ),
        }));
      },

      // Request field actions
      setMethod: (method) => {
        const { activeTabId, request } = get();
        const updated = { ...request, method };
        set((state) => ({
          request: updated,
          tabs: state.tabs.map((t) =>
            t.id === activeTabId
              ? { ...t, name: helperGetTabTitle(updated, t.name.startsWith("Untitled") ? undefined : t.name), request: updated }
              : t,
          ),
        }));
      },

      setUrl: (url) => {
        const { activeTabId, request } = get();
        const updated = { ...request, url };
        set((state) => ({
          request: updated,
          tabs: state.tabs.map((t) =>
            t.id === activeTabId
              ? { ...t, name: helperGetTabTitle(updated), request: updated }
              : t,
          ),
        }));
      },

      setBody: (body) => {
        const { activeTabId, request } = get();
        const updated = { ...request, body };
        set((state) => ({
          request: updated,
          tabs: state.tabs.map((t) =>
            t.id === activeTabId ? { ...t, request: updated } : t,
          ),
        }));
      },

      setAuth: (auth) => {
        const { activeTabId, request } = get();
        const updated = { ...request, auth };
        set((state) => ({
          request: updated,
          tabs: state.tabs.map((t) =>
            t.id === activeTabId ? { ...t, request: updated } : t,
          ),
        }));
      },

      // Params
      addParam: () => {
        const { activeTabId, request } = get();
        const updated: HttpRequest = {
          ...request,
          params: [
            ...request.params,
            { id: crypto.randomUUID(), key: "", value: "", enabled: true },
          ],
        };
        set((state) => ({
          request: updated,
          tabs: state.tabs.map((t) =>
            t.id === activeTabId ? { ...t, request: updated } : t,
          ),
        }));
      },

      updateParam: (id, field, value) => {
        const { activeTabId, request } = get();
        const updated: HttpRequest = {
          ...request,
          params: request.params.map((p) =>
            p.id === id ? { ...p, [field]: value } : p,
          ),
        };
        set((state) => ({
          request: updated,
          tabs: state.tabs.map((t) =>
            t.id === activeTabId ? { ...t, request: updated } : t,
          ),
        }));
      },

      removeParam: (id) => {
        const { activeTabId, request } = get();
        const updated: HttpRequest = {
          ...request,
          params: request.params.filter((p) => p.id !== id),
        };
        set((state) => ({
          request: updated,
          tabs: state.tabs.map((t) =>
            t.id === activeTabId ? { ...t, request: updated } : t,
          ),
        }));
      },

      toggleParam: (id) => {
        const { activeTabId, request } = get();
        const updated: HttpRequest = {
          ...request,
          params: request.params.map((p) =>
            p.id === id ? { ...p, enabled: !p.enabled } : p,
          ),
        };
        set((state) => ({
          request: updated,
          tabs: state.tabs.map((t) =>
            t.id === activeTabId ? { ...t, request: updated } : t,
          ),
        }));
      },

      // Headers
      addHeader: () => {
        const { activeTabId, request } = get();
        const updated: HttpRequest = {
          ...request,
          headers: [
            ...request.headers,
            { id: crypto.randomUUID(), key: "", value: "", enabled: true },
          ],
        };
        set((state) => ({
          request: updated,
          tabs: state.tabs.map((t) =>
            t.id === activeTabId ? { ...t, request: updated } : t,
          ),
        }));
      },

      updateHeader: (id, field, value) => {
        const { activeTabId, request } = get();
        const updated: HttpRequest = {
          ...request,
          headers: request.headers.map((h) =>
            h.id === id ? { ...h, [field]: value } : h,
          ),
        };
        set((state) => ({
          request: updated,
          tabs: state.tabs.map((t) =>
            t.id === activeTabId ? { ...t, request: updated } : t,
          ),
        }));
      },

      removeHeader: (id) => {
        const { activeTabId, request } = get();
        const updated: HttpRequest = {
          ...request,
          headers: request.headers.filter((h) => h.id !== id),
        };
        set((state) => ({
          request: updated,
          tabs: state.tabs.map((t) =>
            t.id === activeTabId ? { ...t, request: updated } : t,
          ),
        }));
      },

      toggleHeader: (id) => {
        const { activeTabId, request } = get();
        const updated: HttpRequest = {
          ...request,
          headers: request.headers.map((h) =>
            h.id === id ? { ...h, enabled: !h.enabled } : h,
          ),
        };
        set((state) => ({
          request: updated,
          tabs: state.tabs.map((t) =>
            t.id === activeTabId ? { ...t, request: updated } : t,
          ),
        }));
      },

      // Form Data
      addFormDataItem: () => {
        const { activeTabId, request } = get();
        const currentItems =
          request.body.type === "form-data" ? request.body.items : [];
        const newItem: FormDataItem = {
          id: crypto.randomUUID(),
          key: "",
          value: "",
          type: "text",
          enabled: true,
        };
        const updated: HttpRequest = {
          ...request,
          body: {
            type: "form-data",
            items: [...currentItems, newItem],
          },
        };
        set((state) => ({
          request: updated,
          tabs: state.tabs.map((t) =>
            t.id === activeTabId ? { ...t, request: updated } : t,
          ),
        }));
      },

      updateFormDataItem: (id, field, value) => {
        const { activeTabId, request } = get();
        if (request.body.type !== "form-data") return;
        const updated: HttpRequest = {
          ...request,
          body: {
            ...request.body,
            items: request.body.items.map((item) =>
              item.id === id ? { ...item, [field]: value } : item,
            ),
          },
        };
        set((state) => ({
          request: updated,
          tabs: state.tabs.map((t) =>
            t.id === activeTabId ? { ...t, request: updated } : t,
          ),
        }));
      },

      removeFormDataItem: (id) => {
        const { activeTabId, request } = get();
        if (request.body.type !== "form-data") return;
        const updated: HttpRequest = {
          ...request,
          body: {
            ...request.body,
            items: request.body.items.filter((item) => item.id !== id),
          },
        };
        set((state) => ({
          request: updated,
          tabs: state.tabs.map((t) =>
            t.id === activeTabId ? { ...t, request: updated } : t,
          ),
        }));
      },

      toggleFormDataItem: (id) => {
        const { activeTabId, request } = get();
        if (request.body.type !== "form-data") return;
        const updated: HttpRequest = {
          ...request,
          body: {
            ...request.body,
            items: request.body.items.map((item) =>
              item.id === id ? { ...item, enabled: !item.enabled } : item,
            ),
          },
        };
        set((state) => ({
          request: updated,
          tabs: state.tabs.map((t) =>
            t.id === activeTabId ? { ...t, request: updated } : t,
          ),
        }));
      },

      // URL-Encoded
      addUrlEncodedItem: () => {
        const { activeTabId, request } = get();
        const currentItems =
          request.body.type === "x-www-form-urlencoded" ? request.body.items : [];
        const newItem: UrlEncodedItem = {
          id: crypto.randomUUID(),
          key: "",
          value: "",
          enabled: true,
        };
        const updated: HttpRequest = {
          ...request,
          body: {
            type: "x-www-form-urlencoded",
            items: [...currentItems, newItem],
          },
        };
        set((state) => ({
          request: updated,
          tabs: state.tabs.map((t) =>
            t.id === activeTabId ? { ...t, request: updated } : t,
          ),
        }));
      },

      updateUrlEncodedItem: (id, field, value) => {
        const { activeTabId, request } = get();
        if (request.body.type !== "x-www-form-urlencoded") return;
        const updated: HttpRequest = {
          ...request,
          body: {
            ...request.body,
            items: request.body.items.map((item) =>
              item.id === id ? { ...item, [field]: value } : item,
            ),
          },
        };
        set((state) => ({
          request: updated,
          tabs: state.tabs.map((t) =>
            t.id === activeTabId ? { ...t, request: updated } : t,
          ),
        }));
      },

      removeUrlEncodedItem: (id) => {
        const { activeTabId, request } = get();
        if (request.body.type !== "x-www-form-urlencoded") return;
        const updated: HttpRequest = {
          ...request,
          body: {
            ...request.body,
            items: request.body.items.filter((item) => item.id !== id),
          },
        };
        set((state) => ({
          request: updated,
          tabs: state.tabs.map((t) =>
            t.id === activeTabId ? { ...t, request: updated } : t,
          ),
        }));
      },

      toggleUrlEncodedItem: (id) => {
        const { activeTabId, request } = get();
        if (request.body.type !== "x-www-form-urlencoded") return;
        const updated: HttpRequest = {
          ...request,
          body: {
            ...request.body,
            items: request.body.items.map((item) =>
              item.id === id ? { ...item, enabled: !item.enabled } : item,
            ),
          },
        };
        set((state) => ({
          request: updated,
          tabs: state.tabs.map((t) =>
            t.id === activeTabId ? { ...t, request: updated } : t,
          ),
        }));
      },

      setActiveTab: (tab) => {
        const { activeTabId } = get();
        set((state) => ({
          activeTab: tab,
          tabs: state.tabs.map((t) =>
            t.id === activeTabId ? { ...t, activeTab: tab } : t,
          ),
        }));
      },

      setExecution: (execution) => {
        const { activeTabId } = get();
        set((state) => ({
          execution,
          tabs: state.tabs.map((t) =>
            t.id === activeTabId ? { ...t, execution } : t,
          ),
        }));
      },
    }),
    {
      name: "devlens-workspace-store",
      partialize: (state) => ({
        tabs: state.tabs,
        activeTabId: state.activeTabId,
      }),
      onRehydrateStorage: () => (state) => {
        if (state && state.tabs.length > 0) {
          const activeTab =
            state.tabs.find((t) => t.id === state.activeTabId) || state.tabs[0];
          state.activeTabId = activeTab.id;
          state.request = activeTab.request;
          state.activeTab = activeTab.activeTab;
          state.execution = activeTab.execution;
        }
      },
    },
  ),
);
