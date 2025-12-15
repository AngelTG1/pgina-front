import { authApi } from "../api/auth.api";
import type { LoginRequest, LoginResponse } from "../types/auth.types";

export async function loginService(data: LoginRequest): Promise<LoginResponse> {
  // No todos usan 2FA: solo incluimos totpCode si existe
  const payload = data.totpCode
    ? data
    : { email: data.email, password: data.password };

  return await authApi.login(payload as LoginRequest);
}
