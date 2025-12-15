import { useState } from "react";
import { useAuthStore } from "../../../app/store";

export function useLogin() {
  const login = useAuthStore((s) => s.login);
  const globalError = useAuthStore((s) => s.error);
  const loading = useAuthStore((s) => s.loading);

  const [localError, setLocalError] = useState<string | null>(null);

  const submit = async (email: string, password: string, totpCode?: string) => {
    try {
      setLocalError(null);
      await login(email, password, totpCode);
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "No se pudo iniciar sesión";
      setLocalError(msg);
    }
  };

  return {
    submit,
    loading,
    error: localError || globalError,
  };
}
