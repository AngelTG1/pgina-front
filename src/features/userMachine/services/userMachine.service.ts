import { api } from "../../../shared/api/axios-instance";

export type CreateUserMachinePayload = {
  userId: number;
  machineId: number;
  allowedFrom?: string | null;
  allowedTo?: string | null;
  isAllowed?: boolean;
};

export async function createUserMachine(payload: CreateUserMachinePayload) {
  await api.post("/user-machine", payload);
}

export type ListUserMachineParams = {
  userId?: number;
  machineId?: number;
  isAllowed?: boolean;
  page?: number;
  limit?: number;
};

export type UserMachineLink = {
  id: number;
  userId: number;
  machineId: number;
  allowedFrom?: string | null;
  allowedTo?: string | null;
  isAllowed: boolean;
};

export type UserMachineListResponse = {
  data: UserMachineLink[];
  meta: { total: number; page: number; limit: number };
};

export async function listUserMachine(params?: ListUserMachineParams) {
  const res = await api.get<{ success: boolean; data: UserMachineLink[]; meta: any }>(
    "/user-machine",
    { params }
  );
  return res.data as unknown as UserMachineListResponse;
}

export async function deleteUserMachine(id: number) {
  await api.delete(`/user-machine/${id}`);
}

export async function updateUserMachine(
  id: number,
  payload: {
    allowedFrom?: string | null;
    allowedTo?: string | null;
    isAllowed?: boolean;
  }
) {
  await api.put(`/user-machine/${id}`, payload);
}
