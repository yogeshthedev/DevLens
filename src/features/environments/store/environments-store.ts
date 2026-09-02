import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Environment, EnvironmentVariable, VariableMap } from "../types";
import { apiRequest } from "../../../services/api-client";

type EnvironmentsStore = {
  environments: Environment[];
  globalVariables: EnvironmentVariable[];
  activeEnvironmentId: string | null;

  // Active environment selection
  setActiveEnvironmentId: (id: string | null) => void;

  // Environment CRUD
  createEnvironment: (name: string, description?: string) => string;
  updateEnvironment: (
    id: string,
    updates: Partial<Pick<Environment, "name" | "description">>,
  ) => void;
  deleteEnvironment: (id: string) => void;
  duplicateEnvironment: (id: string) => void;

  // Environment Variable CRUD
  addVariable: (envId: string) => void;
  updateVariable: (
    envId: string,
    varId: string,
    updates: Partial<EnvironmentVariable>,
  ) => void;
  removeVariable: (envId: string, varId: string) => void;
  toggleVariable: (envId: string, varId: string) => void;

  // Global Variables CRUD
  addGlobalVariable: () => void;
  updateGlobalVariable: (
    varId: string,
    updates: Partial<EnvironmentVariable>,
  ) => void;
  removeGlobalVariable: (varId: string) => void;
  toggleGlobalVariable: (varId: string) => void;

  // Computed & Resolution Helpers
  getActiveVariables: () => VariableMap;
  exportEnvironmentJson: (envId?: string) => string;
  importEnvironmentJson: (
    rawJson: string,
  ) => { success: boolean; message: string; count: number };
};

// Background helper to sync environments with MongoDB if user is authenticated
function triggerCloudSync(environments: Environment[]) {
  const token = localStorage.getItem("devlens_auth_token");
  if (token) {
    apiRequest("/environments/sync", {
      method: "POST",
      body: JSON.stringify({ environments }),
    }).catch(() => {});
  }
}

export const useEnvironmentsStore = create<EnvironmentsStore>()(
  persist(
    (set, get) => ({
      environments: [],
      globalVariables: [],
      activeEnvironmentId: null,

      setActiveEnvironmentId: (id) => set({ activeEnvironmentId: id }),

      createEnvironment: (name, description) => {
        const newId = `env-${crypto.randomUUID()}`;
        const newEnv: Environment = {
          id: newId,
          name: name.trim() || "New Environment",
          description: description?.trim() || "",
          variables: [],
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };

        const updated = [newEnv, ...get().environments];
        set({
          environments: updated,
          activeEnvironmentId: newId,
        });

        triggerCloudSync(updated);
        return newId;
      },

      updateEnvironment: (id, updates) => {
        const updated = get().environments.map((env) =>
          env.id === id
            ? {
                ...env,
                ...updates,
                updatedAt: Date.now(),
              }
            : env,
        );

        set({ environments: updated });
        triggerCloudSync(updated);
      },

      deleteEnvironment: (id) => {
        const remaining = get().environments.filter((env) => env.id !== id);
        const nextActive =
          get().activeEnvironmentId === id
            ? remaining[0]?.id || null
            : get().activeEnvironmentId;

        set({
          environments: remaining,
          activeEnvironmentId: nextActive,
        });

        triggerCloudSync(remaining);
      },

      duplicateEnvironment: (id) => {
        const { environments } = get();
        const target = environments.find((e) => e.id === id);
        if (!target) return;

        const newId = `env-${crypto.randomUUID()}`;
        const newEnv: Environment = {
          ...target,
          id: newId,
          name: `${target.name} (Copy)`,
          variables: target.variables.map((v) => ({
            ...v,
            id: crypto.randomUUID(),
          })),
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };

        const targetIndex = environments.findIndex((e) => e.id === id);
        const updatedList = [...environments];
        updatedList.splice(targetIndex + 1, 0, newEnv);

        set({
          environments: updatedList,
          activeEnvironmentId: newId,
        });

        triggerCloudSync(updatedList);
      },

      // Variable Actions
      addVariable: (envId) => {
        const newVar: EnvironmentVariable = {
          id: crypto.randomUUID(),
          key: "",
          value: "",
          enabled: true,
          isSecret: false,
          description: "",
        };

        const updated = get().environments.map((env) =>
          env.id === envId
            ? {
                ...env,
                variables: [...env.variables, newVar],
                updatedAt: Date.now(),
              }
            : env,
        );

        set({ environments: updated });
        triggerCloudSync(updated);
      },

      updateVariable: (envId, varId, updates) => {
        const updated = get().environments.map((env) =>
          env.id === envId
            ? {
                ...env,
                variables: env.variables.map((v) =>
                  v.id === varId ? { ...v, ...updates } : v,
                ),
                updatedAt: Date.now(),
              }
            : env,
        );

        set({ environments: updated });
        triggerCloudSync(updated);
      },

      removeVariable: (envId, varId) => {
        const updated = get().environments.map((env) =>
          env.id === envId
            ? {
                ...env,
                variables: env.variables.filter((v) => v.id !== varId),
                updatedAt: Date.now(),
              }
            : env,
        );

        set({ environments: updated });
        triggerCloudSync(updated);
      },

      toggleVariable: (envId, varId) => {
        const updated = get().environments.map((env) =>
          env.id === envId
            ? {
                ...env,
                variables: env.variables.map((v) =>
                  v.id === varId ? { ...v, enabled: !v.enabled } : v,
                ),
                updatedAt: Date.now(),
              }
            : env,
        );

        set({ environments: updated });
        triggerCloudSync(updated);
      },

      // Global Variables
      addGlobalVariable: () => {
        const newVar: EnvironmentVariable = {
          id: crypto.randomUUID(),
          key: "",
          value: "",
          enabled: true,
          isSecret: false,
          description: "",
        };

        set((state) => ({
          globalVariables: [...state.globalVariables, newVar],
        }));
      },

      updateGlobalVariable: (varId, updates) => {
        set((state) => ({
          globalVariables: state.globalVariables.map((v) =>
            v.id === varId ? { ...v, ...updates } : v,
          ),
        }));
      },

      removeGlobalVariable: (varId) => {
        set((state) => ({
          globalVariables: state.globalVariables.filter((v) => v.id !== varId),
        }));
      },

      toggleGlobalVariable: (varId) => {
        set((state) => ({
          globalVariables: state.globalVariables.map((v) =>
            v.id === varId ? { ...v, enabled: !v.enabled } : v,
          ),
        }));
      },

      // Merge active variables: globals first, then active environment overrides
      getActiveVariables: () => {
        const { environments, activeEnvironmentId, globalVariables } = get();
        const map: VariableMap = {};

        // 1. Add enabled globals
        for (const g of globalVariables) {
          if (g.enabled && g.key.trim()) {
            map[g.key.trim()] = g.value;
          }
        }

        // 2. Add enabled active environment vars (overriding globals if duplicated)
        if (activeEnvironmentId) {
          const activeEnv = environments.find(
            (e) => e.id === activeEnvironmentId,
          );
          if (activeEnv) {
            for (const v of activeEnv.variables) {
              if (v.enabled && v.key.trim()) {
                map[v.key.trim()] = v.value;
              }
            }
          }
        }

        return map;
      },

      exportEnvironmentJson: (envId) => {
        const { environments, globalVariables } = get();
        if (envId === "globals") {
          return JSON.stringify(
            {
              name: "DevLens Global Variables",
              values: globalVariables,
            },
            null,
            2,
          );
        }

        if (envId) {
          const target = environments.find((e) => e.id === envId);
          return JSON.stringify(
            {
              id: target?.id,
              name: target?.name,
              _postman_variable_scope: "environment",
              values: (target?.variables || []).map((v) => ({
                key: v.key,
                value: v.value,
                enabled: v.enabled,
                type: v.isSecret ? "secret" : "default",
                description: v.description,
              })),
            },
            null,
            2,
          );
        }

        return JSON.stringify({ environments, globalVariables }, null, 2);
      },

      importEnvironmentJson: (rawJson) => {
        try {
          const parsed = JSON.parse(rawJson);

          // Format 1: Postman Environment export format
          if (
            parsed &&
            typeof parsed === "object" &&
            "name" in parsed &&
            Array.isArray(parsed.values)
          ) {
            const importedEnv: Environment = {
              id: `env-${crypto.randomUUID()}`,
              name:
                typeof parsed.name === "string"
                  ? parsed.name
                  : "Imported Environment",
              description:
                typeof parsed.description === "string"
                  ? parsed.description
                  : "Imported Postman Environment",
              createdAt: Date.now(),
              updatedAt: Date.now(),
              variables: (
                parsed.values as Array<Record<string, unknown>>
              ).map((item) => ({
                id: crypto.randomUUID(),
                key: typeof item.key === "string" ? item.key : "",
                value: typeof item.value === "string" ? item.value : "",
                enabled: item.enabled !== false,
                isSecret: item.type === "secret",
                description:
                  typeof item.description === "string"
                    ? item.description
                    : "",
              })),
            };

            const updated = [importedEnv, ...get().environments];
            set({
              environments: updated,
              activeEnvironmentId: importedEnv.id,
            });

            triggerCloudSync(updated);

            return {
              success: true,
              message: `Successfully imported "${importedEnv.name}" with ${importedEnv.variables.length} variables.`,
              count: 1,
            };
          }

          // Format 2: DevLens Full Export ({ environments, globalVariables })
          if (
            parsed &&
            typeof parsed === "object" &&
            Array.isArray(parsed.environments)
          ) {
            const validEnvs: Environment[] = (
              parsed.environments as Array<Record<string, unknown>>
            ).map((env) => ({
              id: `env-${crypto.randomUUID()}`,
              name:
                typeof env.name === "string"
                  ? env.name
                  : "Imported Environment",
              description:
                typeof env.description === "string"
                  ? env.description
                  : "",
              createdAt: Date.now(),
              updatedAt: Date.now(),
              variables: Array.isArray(env.variables)
                ? (
                    env.variables as Array<Record<string, unknown>>
                  ).map((v) => ({
                    id: crypto.randomUUID(),
                    key: typeof v.key === "string" ? v.key : "",
                    value: typeof v.value === "string" ? v.value : "",
                    enabled: v.enabled !== false,
                    isSecret: Boolean(v.isSecret),
                    description:
                      typeof v.description === "string"
                        ? v.description
                        : "",
                  }))
                : [],
            }));

            if (validEnvs.length === 0) {
              return {
                success: false,
                message: "No valid environments found.",
                count: 0,
              };
            }

            const updated = [...validEnvs, ...get().environments];
            set({
              environments: updated,
              activeEnvironmentId: validEnvs[0].id,
            });

            triggerCloudSync(updated);

            return {
              success: true,
              message: `Successfully imported ${validEnvs.length} environments.`,
              count: validEnvs.length,
            };
          }

          return {
            success: false,
            message: "Unrecognized environment file format.",
            count: 0,
          };
        } catch (err) {
          return {
            success: false,
            message:
              err instanceof Error
                ? err.message
                : "Invalid JSON format in uploaded file.",
            count: 0,
          };
        }
      },
    }),
    {
      name: "devlens-environments-store",
    },
  ),
);
