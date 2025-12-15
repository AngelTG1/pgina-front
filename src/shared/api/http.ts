import { api } from "./axios-instance";

export async function httpGet<T>(url: string, params?: Record<string, unknown>) {
  const res = await api.get<T>(url, { params });
  return res.data;
}

export async function httpPost<T, B = unknown>(url: string, body?: B) {
  const res = await api.post<T>(url, body);
  return res.data;
}

export async function httpPut<T, B = unknown>(url: string, body?: B) {
  const res = await api.put<T>(url, body);
  return res.data;
}

export async function httpDelete<T>(url: string) {
  const res = await api.delete<T>(url);
  return res.data;
}
