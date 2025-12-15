export type SessionLog = {
  id?: number | string;
  username?: string | null;
  userId?: number | null;
  eventType: string;
  hostname?: string | null;
  machineId?: number | null;
  ipAddr?: string | null;
  timestamp: string;
  durationSeconds?: number | null;
  extra?: Record<string, any> | null;
};

export type SessionMeta = {
  total: number;
  page: number;
  limit: number;
};

export type SessionListResponse = {
  data: SessionLog[];
  meta: SessionMeta;
};
