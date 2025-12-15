import type { User } from "./user.types";

export interface LoginRequest {
  email: string;
  password: string;
  totpCode?: string;
}

export interface LoginResponse {
  user: User;
  accessToken: string;
}
