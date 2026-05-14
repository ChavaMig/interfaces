import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  adminUsersRequest,
  clearToken,
  getToken,
  loginRequest,
  meRequest,
  registerRequest,
  saveToken,
} from "./authApi";

const mockFetch = vi.fn();
globalThis.fetch = mockFetch;

beforeEach(() => {
  mockFetch.mockReset();
  localStorage.clear();
});

describe("authApi", () => {
  it("loginRequest devuelve el token cuando el login es correcto", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ access_token: "token-login" }),
    });

    const token = await loginRequest({
      email: "user@pelis.com",
      password: "user123",
    });

    expect(token).toBe("token-login");
    expect(mockFetch).toHaveBeenCalledWith(
      "http://localhost:8000/auth/login",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({
          email: "user@pelis.com",
          password: "user123",
        }),
      }),
    );
  });

  it("loginRequest lanza error si las credenciales son incorrectas", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 401,
    });

    await expect(
      loginRequest({ email: "mal@pelis.com", password: "bad" }),
    ).rejects.toThrow("Credenciales incorrectas.");
  });

  it("registerRequest devuelve el token cuando el registro es correcto", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ access_token: "token-register" }),
    });

    const token = await registerRequest({
      email: "nuevo@pelis.com",
      password: "nuevo123",
    });

    expect(token).toBe("token-register");
    expect(mockFetch).toHaveBeenCalledWith(
      "http://localhost:8000/auth/register",
      expect.objectContaining({
        method: "POST",
      }),
    );
  });

  it("meRequest devuelve el usuario autenticado", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        id: 1,
        email: "admin@pelis.com",
        role: "admin",
      }),
    });

    const user = await meRequest("token-admin");

    expect(user).toEqual({
      id: 1,
      email: "admin@pelis.com",
      role: "admin",
    });
    expect(mockFetch).toHaveBeenCalledWith(
      "http://localhost:8000/me",
      expect.objectContaining({
        headers: {
          Authorization: "Bearer token-admin",
        },
      }),
    );
  });

  it("adminUsersRequest devuelve usuarios sin depender del backend real", async () => {
    const users = [
      { id: 1, email: "admin@pelis.com", role: "admin" },
      { id: 2, email: "user@pelis.com", role: "user" },
    ];

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => users,
    });

    const result = await adminUsersRequest("token-admin");

    expect(result).toEqual(users);
    expect(mockFetch).toHaveBeenCalledWith(
      "http://localhost:8000/admin/users",
      expect.objectContaining({
        headers: {
          Authorization: "Bearer token-admin",
        },
      }),
    );
  });

  it("saveToken, getToken y clearToken gestionan el token en localStorage", () => {
    saveToken("token-guardado");

    expect(getToken()).toBe("token-guardado");

    clearToken();

    expect(getToken()).toBeNull();
  });
});
