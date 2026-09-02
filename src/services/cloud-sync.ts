import { apiRequest } from "./api-client";
import { useCollectionsStore } from "../features/collections/store/collections-store";
import { useEnvironmentsStore } from "../features/environments/store/environments-store";
import { useHistoryStore } from "../features/history/store/history-store";
import type { Collection } from "../features/collections/types";
import type { Environment } from "../features/environments/types";
import type { HistoryEntry } from "../features/history/types";

export async function fetchCloudData(): Promise<{
  success: boolean;
  message: string;
}> {
  const token = localStorage.getItem("devlens_auth_token");
  if (!token) {
    return { success: false, message: "Not authenticated" };
  }

  try {
    // 1. Fetch Collections from MongoDB
    const colRes = await apiRequest<{
      success: boolean;
      collections: Array<{
        _id: string;
        clientGeneratedId?: string;
        name: string;
        description?: string;
        folders: Collection["folders"];
        requests: Collection["requests"];
        createdAt: string;
        updatedAt: string;
      }>;
    }>("/collections");

    if (colRes.success && Array.isArray(colRes.collections)) {
      if (colRes.collections.length > 0) {
        const mappedCollections: Collection[] = colRes.collections.map((c) => ({
          id: c.clientGeneratedId || c._id,
          name: c.name,
          description: c.description || "",
          folders: c.folders || [],
          requests: c.requests || [],
          createdAt: new Date(c.createdAt).getTime(),
          updatedAt: new Date(c.updatedAt).getTime(),
        }));

        useCollectionsStore.setState({
          collections: mappedCollections,
          selectedCollectionId: mappedCollections[0]?.id || null,
        });
      }
    }

    // 2. Fetch Environments from MongoDB
    const envRes = await apiRequest<{
      success: boolean;
      environments: Array<{
        _id: string;
        clientGeneratedId?: string;
        name: string;
        description?: string;
        variables: Environment["variables"];
        createdAt: string;
        updatedAt: string;
      }>;
    }>("/environments");

    if (envRes.success && Array.isArray(envRes.environments)) {
      if (envRes.environments.length > 0) {
        const mappedEnvironments: Environment[] = envRes.environments.map(
          (e) => ({
            id: e.clientGeneratedId || e._id,
            name: e.name,
            description: e.description || "",
            variables: e.variables || [],
            createdAt: new Date(e.createdAt).getTime(),
            updatedAt: new Date(e.updatedAt).getTime(),
          }),
        );

        useEnvironmentsStore.setState({
          environments: mappedEnvironments,
          activeEnvironmentId: mappedEnvironments[0]?.id || null,
        });
      }
    }

    // 3. Fetch History from MongoDB
    const histRes = await apiRequest<{
      success: boolean;
      history: Array<{
        _id: string;
        clientGeneratedId?: string;
        request: HistoryEntry["request"];
        status: number;
        statusText: string;
        duration: number;
        size: number;
        isStarred: boolean;
        executedAt: string;
      }>;
    }>("/history");

    if (histRes.success && Array.isArray(histRes.history)) {
      if (histRes.history.length > 0) {
        const mappedHistory: HistoryEntry[] = histRes.history.map((h) => ({
          id: h.clientGeneratedId || h._id,
          timestamp: new Date(h.executedAt).getTime(),
          request: h.request,
          response: null,
          error: h.status >= 400 || h.status === 0 ? h.statusText || "Request failed" : null,
          status: h.status,
          duration: h.duration || 0,
          size: h.size || 0,
          isStarred: Boolean(h.isStarred),
        }));

        useHistoryStore.setState({
          entries: mappedHistory,
        });
      }
    }

    return {
      success: true,
      message: "Synced collections, environments, and history from MongoDB",
    };
  } catch (err) {
    return {
      success: false,
      message:
        err instanceof Error ? err.message : "Failed to sync from cloud",
    };
  }
}

export async function syncAllToCloud(): Promise<{
  success: boolean;
  message: string;
}> {
  const token = localStorage.getItem("devlens_auth_token");
  if (!token) {
    return { success: false, message: "Please sign in to sync with MongoDB" };
  }

  try {
    const collections = useCollectionsStore.getState().collections;
    const environments = useEnvironmentsStore.getState().environments;

    // Sync Collections to MongoDB
    await apiRequest("/collections/sync", {
      method: "POST",
      body: JSON.stringify({ collections }),
    });

    // Sync Environments to MongoDB
    await apiRequest("/environments/sync", {
      method: "POST",
      body: JSON.stringify({ environments }),
    });

    return {
      success: true,
      message: "All data successfully synced to MongoDB",
    };
  } catch (err) {
    return {
      success: false,
      message: err instanceof Error ? err.message : "Failed to sync to MongoDB",
    };
  }
}
