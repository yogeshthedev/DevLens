import { create } from "zustand";
import { persist } from "zustand/middleware";
import { apiRequest } from "../../../services/api-client";
import { fetchCloudData } from "../../../services/cloud-sync";
import { useCollectionsStore } from "../../collections/store/collections-store";
import { useEnvironmentsStore } from "../../environments/store/environments-store";
import { useHistoryStore } from "../../history/store/history-store";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
};

type AuthState = {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  checkSession: () => Promise<void>;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (email, password) => {
        set({ isLoading: true, error: null });
        try {
          const res = await apiRequest<{
            success: boolean;
            token: string;
            user: AuthUser;
          }>("/auth/login", {
            method: "POST",
            body: JSON.stringify({ email, password }),
          });

          localStorage.setItem("devlens_auth_token", res.token);
          set({
            user: res.user,
            token: res.token,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });

          // Fetch MongoDB data into stores
          fetchCloudData().catch(() => {});
        } catch (err) {
          const msg = err instanceof Error ? err.message : "Failed to login";
          set({ isLoading: false, error: msg });
          throw err;
        }
      },

      register: async (name, email, password) => {
        set({ isLoading: true, error: null });
        try {
          const res = await apiRequest<{
            success: boolean;
            token: string;
            user: AuthUser;
          }>("/auth/register", {
            method: "POST",
            body: JSON.stringify({ name, email, password }),
          });

          localStorage.setItem("devlens_auth_token", res.token);
          set({
            user: res.user,
            token: res.token,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });

          fetchCloudData().catch(() => {});
        } catch (err) {
          const msg = err instanceof Error ? err.message : "Failed to register";
          set({ isLoading: false, error: msg });
          throw err;
        }
      },

      logout: () => {
        localStorage.removeItem("devlens_auth_token");
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          error: null,
        });

        // Reset stores to clean blank state on logout
        useCollectionsStore.setState({
          collections: [],
          selectedCollectionId: null,
          selectedRequestId: null,
        });
        useEnvironmentsStore.setState({
          environments: [],
          globalVariables: [],
          activeEnvironmentId: null,
        });
        useHistoryStore.setState({
          entries: [],
        });
      },

      checkSession: async () => {
        const token = get().token;
        if (!token) return;

        try {
          const res = await apiRequest<{
            success: boolean;
            user: AuthUser;
          }>("/auth/me");
          set({ user: res.user, isAuthenticated: true });
          fetchCloudData().catch(() => {});
        } catch {
          get().logout();
        }
      },
    }),
    {
      name: "devlens-auth-session",
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);
