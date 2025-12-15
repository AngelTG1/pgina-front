import type { User } from "../../auth/types/user.types";

export type UserListMeta = {
  total: number;
  page: number;
  limit: number;
};

export type UserListResponse = {
  data: User[];
  meta: UserListMeta;
};

export type CreateUserPayload = {
  username: string;
  email?: string;
  fullName?: string;
  phone?: string;
  role: User["role"];
  password: string;
};

export type UpdateUserPayload = Partial<Omit<CreateUserPayload, "password">>;
