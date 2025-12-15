import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { setupInterceptors } from "../shared/api/axios-instance";
import { useAuthStore } from "./store";
import ToastContainer from "../shared/components/ToastContainer";

interface AppProvidersProps {
  children: ReactNode;
}

export const AppProviders = ({ children }: AppProvidersProps) => {
  const refreshAccessToken = useAuthStore((s) => s.refreshAccessToken);
  const logout = useAuthStore((s) => s.logout);
  const didInit = useRef(false);

  useEffect(() => {
    if (didInit.current) return;
    didInit.current = true;

    // Configurar interceptores UNA sola vez
    setupInterceptors({
      getAccessToken: () => useAuthStore.getState().accessToken,
      refreshAccessToken,
      onUnauthorized: logout,
    });

    // Intento de refresh al cargar la app (si hay cookie refresh válida)
    refreshAccessToken().catch(() => {
      // No hacemos nada, el usuario simplemente no tiene sesión
    });
  }, [refreshAccessToken, logout]);

  return (
    <>
      {children}
      <ToastContainer />
    </>
  );
};
