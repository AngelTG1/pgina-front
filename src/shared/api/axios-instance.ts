import axios from "axios";

// Base de la API (auth vive en http://localhost:3000/api)
const envBase = import.meta.env.VITE_API_URL?.trim();
const baseURL =
  envBase && envBase !== "/" ? envBase : "http://localhost:3000/api";

export const api = axios.create({
  baseURL,
  withCredentials: true, // para enviar cookies (refresh_token)
});

type SetupInterceptorsParams = {
  getAccessToken: () => string | null;
  refreshAccessToken: () => Promise<void>;
  onUnauthorized: () => Promise<void> | void;
};

let alreadySetup = false;

export const setupInterceptors = ({
  getAccessToken,
  refreshAccessToken,
  onUnauthorized,
}: SetupInterceptorsParams) => {
  if (alreadySetup) return;
  alreadySetup = true;

  // Request: agregar Bearer Token si existe
  api.interceptors.request.use((config) => {
    const token = getAccessToken();
    if (token) {
      config.headers = config.headers ?? {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  // Response: intentar refresh en 401
  api.interceptors.response.use(
    (response) => response,
    async (error) => {
      const originalRequest = error.config as any;
      const isRefreshCall = originalRequest?.url?.includes("/auth/refresh");

      // Si el propio refresh devuelve 401, no lo volvemos a intentar
      if (isRefreshCall) {
        return Promise.reject(error);
      }

      if (error.response?.status === 401 && !originalRequest._retry) {
        originalRequest._retry = true;
        try {
          await refreshAccessToken();
          return api(originalRequest);
        } catch (refreshError) {
          await onUnauthorized();
          return Promise.reject(refreshError);
        }
      }

      return Promise.reject(error);
    }
  );
};
