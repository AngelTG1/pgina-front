import { create } from "zustand";
import type { User } from "../features/auth/types/user.types";
import { loginService } from "../features/auth/services/login.service";
import { refreshService } from "../features/auth/services/refresh.service";
import { logoutService } from "../features/auth/services/logout.service";

interface AuthState {
  user: User | null;
  accessToken: string | null;
  loading: boolean;
  error: string | null;

  login: (email: string, password: string, totpCode?: string) => Promise<void>;
  refreshAccessToken: () => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  loading: false,
  error: null,

  login: async (email, password, totpCode) => {
    try {
      set({ loading: true, error: null });

      const { user, accessToken } = await loginService({
        email,
        password,
        totpCode,
      });

      set({
        user,
        accessToken,
        loading: false,
        error: null,
      });
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Error al iniciar sesión";
      set({ error: msg, loading: false });
      throw err;
    }
  },

  refreshAccessToken: async () => {
    try {
      const { user, accessToken } = await refreshService();
      set({
        user,
        accessToken,
      });
    } catch (err) {
      // si falla el refresh, dejamos que el interceptor se encargue de cerrar sesión
      const status = (err as any)?.response?.status;
      if (status && status !== 401) {
        console.warn("No se pudo refrescar el token", err);
      }
      throw err;
    }
  },

  logout: async () => {
    try {
      await logoutService();
    } catch (err) {
      console.warn("Error al hacer logout (ignorado)", err);
    } finally {
      set({ user: null, accessToken: null, error: null });
    }
  },

})); 
