export type AdminAudit = {
  id?: number | string;
  adminUserId?: number | null;
  actionType: string;
  targetTable?: string | null;
  targetId?: string | null;
  details?: Record<string, any> | null;
  timestamp: string;
};

export type AdminAuditMeta = {
  total: number;
  page: number;
  limit: number;
};

export type AdminAuditListResponse = {
  data: AdminAudit[];
  meta: AdminAuditMeta;
};
