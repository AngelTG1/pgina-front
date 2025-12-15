import { authApi } from "../api/auth.api";

export async function logoutService(): Promise<void> {
  return await authApi.logout();
}
