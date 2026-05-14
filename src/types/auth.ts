export type AppRole = "admin" | "editor" | "user";

export interface AuthUser {
  id?: number | string;
  email?: string;
  role?: AppRole | string;
  [key: string]: unknown;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
}
