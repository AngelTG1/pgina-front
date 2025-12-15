import { authApi } from "../api/auth.api";
import type { LoginResponse } from "../types/auth.types";

export async function refreshService(): Promise<LoginResponse> {
  return await authApi.refresh();
}
