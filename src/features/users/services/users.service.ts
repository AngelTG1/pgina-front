import { httpGet } from "../../../shared/api/http";
import type { UserListResponse } from "../types/users.types";
import type { UserRole } from "../../auth/types/user.types";
import { api } from "../../../shared/api/axios-instance";
import type { User } from "../../auth/types/user.types";
import type { CreateUserPayload } from "../types/users.types";

export type GetUsersParams = {
  search?: string;
  role?: UserRole;
  isActive?: boolean;
  page?: number;
  limit?: number;
};

export async function getUsers(params?: GetUsersParams) {
  return httpGet<UserListResponse>("/users", params);
}

export async function getUser(id: number) {
  const res = await api.get<{ success: boolean; data: User }>(`/users/${id}`);
  return res.data.data;
}

export async function disableUser(id: number) {
  await api.patch(`/users/${id}/disable`);
}

export async function updateUser(id: number, payload: Partial<User>) {
  const res = await api.put<{ success: boolean; data: User }>(`/users/${id}`, payload);
  return res.data.data;
}

export async function createUser(payload: CreateUserPayload) {
  const res = await api.post<{ success: boolean; data: User }>("/users", payload);
  return res.data.data;
}

export async function importUsersCsv(file: File) {
  const formData = new FormData();
  formData.append("file", file);
  const res = await api.post<{ success: boolean; data: { created: number; errors: any[] } }>(
    "/users/import",
    formData,
    { headers: { "Content-Type": "multipart/form-data" } }
  );
  return res.data.data;
}

export async function setup2fa() {
  const res = await api.post<{ success: boolean; data: { otpauthUrl: string; base32: string } }>(
    "/auth/2fa/setup"
  );
  return res.data.data;
}

export async function verify2fa(totpCode: string) {
  const res = await api.post<{ success: boolean; data: { enabled: boolean } }>(
    "/auth/2fa/verify",
    { totpCode }
  );
  return res.data.data;
}
