import type { AuthUser, LoginRequest, RegisterRequest } from "../types/auth";

const API_BASE_URL = "http://localhost:8000";
const TOKEN_STORAGE_KEY = "auth_token";

type LoginResponse = {
  access_token: string;
};

// saco el token que devuelve mi api
function extractToken(data: LoginResponse): string {
  if (!data.access_token) {
    throw new Error("La API no devolvio token.");
  }

  return data.access_token;
}

// guardo el token para mantener la sesion
export function saveToken(token: string) {
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
}

// recupero el token guardado
export function getToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

// borro el token al cerrar sesion
export function clearToken() {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
}

// peticion para iniciar sesion
export async function loginRequest(payload: LoginRequest): Promise<string> {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error("Credenciales incorrectas.");
  }

  const data = (await response.json()) as LoginResponse;
  return extractToken(data);
}

// peticion para registrar usuario
export async function registerRequest(payload: RegisterRequest): Promise<string> {
  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error("No se pudo registrar el usuario.");
  }

  const data = (await response.json()) as LoginResponse;
  return extractToken(data);
}

// peticion para saber que usuario esta logueado
export async function meRequest(token: string): Promise<AuthUser> {
  const response = await fetch(`${API_BASE_URL}/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("Token invalido o caducado.");
  }

  return (await response.json()) as AuthUser;
}

// peticion de admin para listar usuarios
export async function adminUsersRequest(token: string): Promise<AuthUser[]> {
  const response = await fetch(`${API_BASE_URL}/admin/users`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("No se pudieron cargar los usuarios.");
  }

  return (await response.json()) as AuthUser[];
}
