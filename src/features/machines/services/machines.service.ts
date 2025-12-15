import { httpGet } from "../../../shared/api/http";
import { api } from "../../../shared/api/axios-instance";
import type { MachinesListResponse, Machine } from "../types/machines.types";

export type GetMachinesParams = {
  search?: string;
  isActive?: boolean;
  page?: number;
  limit?: number;
};

export async function getMachines(params?: GetMachinesParams) {
  return httpGet<MachinesListResponse>("/machines", params);
}

export async function updateMachine(id: number, payload: Partial<Machine>) {
  const res = await api.put<{ success: boolean; data: Machine }>(`/machines/${id}`, payload);
  return res.data.data;
}

export async function createMachine(payload: Omit<Machine, "id" | "createdAt">) {
  const res = await api.post<{ success: boolean; data: Machine }>("/machines", payload);
  return res.data.data;
}

export async function deleteMachine(id: number) {
  await api.delete(`/machines/${id}`);
}
