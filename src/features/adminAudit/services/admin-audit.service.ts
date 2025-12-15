import { httpGet } from "../../../shared/api/http";
import type { AdminAuditListResponse } from "../types/admin-audit.types";

export type GetAdminAuditParams = {
  actionType?: string;
  targetTable?: string;
  adminUserId?: number;
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
};

export async function getAdminAudit(params?: GetAdminAuditParams) {
  return httpGet<AdminAuditListResponse>("/admin/audit", params);
}
