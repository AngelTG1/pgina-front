export type UserRole = "student" | "staff" | "admin" | "other";

export interface User {
  id: number;
  username: string;
  role: UserRole;
  fullName?: string | null;
  email?: string | null;
  phone?: string | null;
  isActive: boolean;

  createdAt?: string | null;
  updatedAt?: string | null;
  lastLogin?: string | null;
  lastFailedLogin?: string | null;
  failedLoginCount?: number | null;
  lastPasswordChange?: string | null;
  mustChangePassword?: boolean;
  twoFactorEnabled?: boolean;
}
