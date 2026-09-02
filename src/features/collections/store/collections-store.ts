import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Collection, CollectionFolder, SavedRequest } from "../types";
import type { HttpRequest } from "../../request-builder/types";
import { apiRequest } from "../../../services/api-client";

type CollectionsStore = {
  collections: Collection[];
  selectedCollectionId: string | null;
  selectedRequestId: string | null;

  setSelectedCollectionId: (id: string | null) => void;
  setSelectedRequestId: (id: string | null) => void;

  // Collection CRUD
  createCollection: (name: string, description?: string) => string;
  updateCollection: (
    id: string,
    updates: Partial<Pick<Collection, "name" | "description">>,
  ) => void;
  deleteCollection: (id: string) => void;

  // Folder CRUD
  createFolder: (collectionId: string, name: string) => string;
  updateFolder: (
    collectionId: string,
    folderId: string,
    name: string,
  ) => void;
  deleteFolder: (collectionId: string, folderId: string) => void;

  // Saved Request CRUD
  saveRequest: (
    collectionId: string,
    request: HttpRequest,
    name: string,
    folderId?: string,
    description?: string,
  ) => string;
  updateSavedRequest: (
    collectionId: string,
    requestId: string,
    updates: Partial<SavedRequest>,
  ) => void;
  deleteSavedRequest: (collectionId: string, requestId: string) => void;
  duplicateSavedRequest: (collectionId: string, requestId: string) => void;

  // Import / Export
  exportCollectionJson: (collectionId?: string) => string;
  importCollectionJson: (
    jsonString: string,
  ) => { success: boolean; message: string; count: number };
};

// Background helper to sync collections with MongoDB if user is authenticated
function triggerCloudSync(collections: Collection[]) {
  const token = localStorage.getItem("devlens_auth_token");
  if (token) {
    apiRequest("/collections/sync", {
      method: "POST",
      body: JSON.stringify({ collections }),
    }).catch(() => {});
  }
}

export const useCollectionsStore = create<CollectionsStore>()(
  persist(
    (set, get) => ({
      collections: [],
      selectedCollectionId: null,
      selectedRequestId: null,

      setSelectedCollectionId: (id) => set({ selectedCollectionId: id }),
      setSelectedRequestId: (id) => set({ selectedRequestId: id }),

      createCollection: (name, description) => {
        const newId = `col-${crypto.randomUUID()}`;
        const newCollection: Collection = {
          id: newId,
          name: name.trim() || "Untitled Collection",
          description: description?.trim() || "",
          folders: [],
          requests: [],
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };

        const updated = [newCollection, ...get().collections];
        set({
          collections: updated,
          selectedCollectionId: newId,
        });

        triggerCloudSync(updated);
        return newId;
      },

      updateCollection: (id, updates) => {
        const updated = get().collections.map((col) =>
          col.id === id
            ? {
                ...col,
                ...updates,
                updatedAt: Date.now(),
              }
            : col,
        );

        set({ collections: updated });
        triggerCloudSync(updated);
      },

      deleteCollection: (id) => {
        const filtered = get().collections.filter((col) => col.id !== id);
        set((state) => ({
          collections: filtered,
          selectedCollectionId:
            state.selectedCollectionId === id
              ? filtered[0]?.id || null
              : state.selectedCollectionId,
          selectedRequestId: null,
        }));

        triggerCloudSync(filtered);
      },

      createFolder: (collectionId, name) => {
        const folderId = `folder-${crypto.randomUUID()}`;
        const newFolder: CollectionFolder = {
          id: folderId,
          name: name.trim() || "New Folder",
          requests: [],
          createdAt: Date.now(),
        };

        const updated = get().collections.map((col) =>
          col.id === collectionId
            ? {
                ...col,
                folders: [...col.folders, newFolder],
                updatedAt: Date.now(),
              }
            : col,
        );

        set({ collections: updated });
        triggerCloudSync(updated);
        return folderId;
      },

      updateFolder: (collectionId, folderId, name) => {
        const updated = get().collections.map((col) =>
          col.id === collectionId
            ? {
                ...col,
                folders: col.folders.map((f) =>
                  f.id === folderId
                    ? { ...f, name: name.trim() || f.name }
                    : f,
                ),
                updatedAt: Date.now(),
              }
            : col,
        );

        set({ collections: updated });
        triggerCloudSync(updated);
      },

      deleteFolder: (collectionId, folderId) => {
        const updated = get().collections.map((col) =>
          col.id === collectionId
            ? {
                ...col,
                folders: col.folders.filter((f) => f.id !== folderId),
                updatedAt: Date.now(),
              }
            : col,
        );

        set({ collections: updated });
        triggerCloudSync(updated);
      },

      saveRequest: (collectionId, request, name, folderId, description) => {
        const reqId = `req-${crypto.randomUUID()}`;
        const newSavedReq: SavedRequest = {
          id: reqId,
          name: name.trim() || "Saved Request",
          description: description || "",
          request: JSON.parse(JSON.stringify(request)),
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };

        const updated = get().collections.map((col) => {
          if (col.id !== collectionId) return col;

          if (folderId) {
            return {
              ...col,
              folders: col.folders.map((f) =>
                f.id === folderId
                  ? { ...f, requests: [...f.requests, newSavedReq] }
                  : f,
              ),
              updatedAt: Date.now(),
            };
          }

          return {
            ...col,
            requests: [...col.requests, newSavedReq],
            updatedAt: Date.now(),
          };
        });

        set({
          collections: updated,
          selectedCollectionId: collectionId,
          selectedRequestId: reqId,
        });

        triggerCloudSync(updated);
        return reqId;
      },

      updateSavedRequest: (collectionId, requestId, updates) => {
        const updated = get().collections.map((col) => {
          if (col.id !== collectionId) return col;

          return {
            ...col,
            requests: col.requests.map((r) =>
              r.id === requestId
                ? { ...r, ...updates, updatedAt: Date.now() }
                : r,
            ),
            folders: col.folders.map((f) => ({
              ...f,
              requests: f.requests.map((r) =>
                r.id === requestId
                  ? { ...r, ...updates, updatedAt: Date.now() }
                  : r,
              ),
            })),
            updatedAt: Date.now(),
          };
        });

        set({ collections: updated });
        triggerCloudSync(updated);
      },

      deleteSavedRequest: (collectionId, requestId) => {
        const updated = get().collections.map((col) => {
          if (col.id !== collectionId) return col;

          return {
            ...col,
            requests: col.requests.filter((r) => r.id !== requestId),
            folders: col.folders.map((f) => ({
              ...f,
              requests: f.requests.filter((r) => r.id !== requestId),
            })),
            updatedAt: Date.now(),
          };
        });

        set((state) => ({
          collections: updated,
          selectedRequestId:
            state.selectedRequestId === requestId
              ? null
              : state.selectedRequestId,
        }));

        triggerCloudSync(updated);
      },

      duplicateSavedRequest: (collectionId, requestId) => {
        const { collections } = get();
        const targetCol = collections.find((c) => c.id === collectionId);
        if (!targetCol) return;

        let targetReq = targetCol.requests.find((r) => r.id === requestId);
        let targetFolderId: string | undefined = undefined;

        if (!targetReq) {
          for (const f of targetCol.folders) {
            const found = f.requests.find((r) => r.id === requestId);
            if (found) {
              targetReq = found;
              targetFolderId = f.id;
              break;
            }
          }
        }

        if (!targetReq) return;

        get().saveRequest(
          collectionId,
          targetReq.request,
          `${targetReq.name} (Copy)`,
          targetFolderId,
          targetReq.description,
        );
      },

      exportCollectionJson: (collectionId) => {
        const { collections } = get();
        if (collectionId) {
          const col = collections.find((c) => c.id === collectionId);
          return JSON.stringify(col || {}, null, 2);
        }
        return JSON.stringify(collections, null, 2);
      },

      importCollectionJson: (rawJson) => {
        try {
          const parsed = JSON.parse(rawJson);

          // Handle Postman Collection format v2.1
          if (parsed.info && parsed.item) {
            const postmanCol: Collection = {
              id: `col-${crypto.randomUUID()}`,
              name: parsed.info.name || "Imported Postman Collection",
              description: parsed.info.description || "",
              createdAt: Date.now(),
              updatedAt: Date.now(),
              folders: [],
              requests: [],
            };

            for (const item of parsed.item) {
              if (item.item && Array.isArray(item.item)) {
                const folder: CollectionFolder = {
                  id: `folder-${crypto.randomUUID()}`,
                  name: item.name || "Folder",
                  createdAt: Date.now(),
                  requests: (
                    item.item as Array<Record<string, unknown>>
                  ).map((reqItem) => {
                    const reqObj =
                      (reqItem.request as Record<string, unknown>) || {};
                    const method = (
                      typeof reqObj.method === "string"
                        ? reqObj.method
                        : "GET"
                    ).toUpperCase() as import("../../request-builder/types").HttpMethod;
                    const rawUrl =
                      typeof reqObj.url === "string"
                        ? reqObj.url
                        : ((reqObj.url as Record<string, unknown>)
                            ?.raw as string) || "";
                    const rawHeaders = Array.isArray(reqObj.header)
                      ? (reqObj.header as Array<Record<string, unknown>>)
                      : [];
                    return {
                      id: `req-${crypto.randomUUID()}`,
                      name:
                        typeof reqItem.name === "string"
                          ? reqItem.name
                          : "Request",
                      createdAt: Date.now(),
                      updatedAt: Date.now(),
                      request: {
                        method,
                        url: rawUrl,
                        params: [],
                        headers: rawHeaders.map((h) => ({
                          id: crypto.randomUUID(),
                          key:
                            typeof h.key === "string" ? h.key : "",
                          value:
                            typeof h.value === "string" ? h.value : "",
                          enabled: !h.disabled,
                        })),
                        body: { type: "none" as const },
                        auth: { type: "none" as const },
                      },
                    };
                  }),
                };
                postmanCol.folders.push(folder);
              } else {
                const reqObj =
                  (item.request as Record<string, unknown>) || {};
                const method = (
                  typeof reqObj.method === "string"
                    ? reqObj.method
                    : "GET"
                ).toUpperCase() as import("../../request-builder/types").HttpMethod;
                const rawUrl =
                  typeof reqObj.url === "string"
                    ? reqObj.url
                    : ((reqObj.url as Record<string, unknown>)
                        ?.raw as string) || "";
                const rawHeaders = Array.isArray(reqObj.header)
                  ? (reqObj.header as Array<Record<string, unknown>>)
                  : [];
                postmanCol.requests.push({
                  id: `req-${crypto.randomUUID()}`,
                  name:
                    typeof item.name === "string"
                      ? item.name
                      : "Request",
                  createdAt: Date.now(),
                  updatedAt: Date.now(),
                  request: {
                    method,
                    url: rawUrl,
                    params: [],
                    headers: rawHeaders.map((h) => ({
                      id: crypto.randomUUID(),
                      key: typeof h.key === "string" ? h.key : "",
                      value:
                        typeof h.value === "string" ? h.value : "",
                      enabled: !h.disabled,
                    })),
                    body: { type: "none" as const },
                    auth: { type: "none" as const },
                  },
                });
              }
            }

            const updated = [postmanCol, ...get().collections];
            set({
              collections: updated,
              selectedCollectionId: postmanCol.id,
            });

            triggerCloudSync(updated);

            return {
              success: true,
              message: `Successfully imported "${postmanCol.name}" from Postman.`,
              count: 1,
            };
          }

          // Handle DevLens Array of Collections
          if (Array.isArray(parsed)) {
            const valid = parsed.filter(
              (c) => c.name && (c.folders || c.requests),
            );
            if (valid.length === 0) {
              return {
                success: false,
                message: "No valid collections found in JSON.",
                count: 0,
              };
            }
            const updated = [...valid, ...get().collections];
            set({
              collections: updated,
              selectedCollectionId: valid[0].id,
            });
            triggerCloudSync(updated);
            return {
              success: true,
              message: `Successfully imported ${valid.length} collections.`,
              count: valid.length,
            };
          }

          // Handle Single DevLens Collection
          if (parsed.name && (parsed.folders || parsed.requests)) {
            const singleCol = {
              ...parsed,
              id: `col-${crypto.randomUUID()}`,
            };
            const updated = [singleCol, ...get().collections];
            set({
              collections: updated,
              selectedCollectionId: singleCol.id,
            });
            triggerCloudSync(updated);
            return {
              success: true,
              message: `Successfully imported collection "${singleCol.name}".`,
              count: 1,
            };
          }

          return {
            success: false,
            message: "Unrecognized collection format.",
            count: 0,
          };
        } catch (err) {
          return {
            success: false,
            message:
              err instanceof Error
                ? err.message
                : "Failed to parse JSON file.",
            count: 0,
          };
        }
      },
    }),
    {
      name: "devlens-collections-store",
    },
  ),
);
