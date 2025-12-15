import { api } from "../../../shared/api/axios-instance";
import type { LoginRequest, LoginResponse } from "../types/auth.types";

/**
 * IMPORTANTE:
 * Tu backend responde así:
 * { success: true, data: { user, accessToken } }
 * Por eso hago `r.data.data`
 */

export const authApi = {
  login: (payload: LoginRequest): Promise<LoginResponse> =>
    api.post("/auth/login", payload).then((res) => res.data.data),

  refresh: (): Promise<LoginResponse> =>
    api.post("/auth/refresh").then((res) => res.data.data),

  logout: (): Promise<void> =>
    api.post("/auth/logout").then(() => undefined),
};
