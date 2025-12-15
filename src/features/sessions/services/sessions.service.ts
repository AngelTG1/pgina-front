import { httpGet } from "../../../shared/api/http";
import type { SessionListResponse } from "../types/session.types";

export type GetSessionsParams = {
  username?: string;
  hostname?: string;
  eventType?: string;
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
};

export async function getSessionLogs(params?: GetSessionsParams) {
  return httpGet<SessionListResponse>("/sessions", params);
}
