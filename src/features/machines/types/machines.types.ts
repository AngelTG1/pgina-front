export type Machine = {
  id?: number;
  hostname: string;
  fqdn?: string | null;
  ipAddr?: string | null;
  location?: string | null;
  isActive?: boolean;
  createdAt?: string | null;
};

export type MachinesListMeta = {
  total: number;
  page: number;
  limit: number;
};

export type MachinesListResponse = {
  data: Machine[];
  meta: MachinesListMeta;
};
