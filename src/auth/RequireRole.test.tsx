import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import RequireRole from "./RequireRole";

let mockAuthValue: any = {
  token: null,
  user: null,
  loadingSession: false,
  login: vi.fn(),
  register: vi.fn(),
  logout: vi.fn(),
};

vi.mock("./AuthContext", () => ({
  useAuth: () => mockAuthValue,
}));

function renderAdminRoute() {
  return render(
    <MemoryRouter initialEntries={["/admin"]}>
      <Routes>
        <Route
          path="/admin"
          element={
            <RequireRole allowedRoles={["admin"]}>
              <p>Dashboard admin</p>
            </RequireRole>
          }
        />
        <Route path="/login" element={<p>Pagina login</p>} />
        <Route path="/me" element={<p>Mi perfil</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("RequireRole", () => {
  it("redirige a login si no hay token", () => {
    mockAuthValue = {
      token: null,
      user: null,
      loadingSession: false,
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn(),
    };

    renderAdminRoute();

    expect(screen.getByText(/pagina login/i)).toBeInTheDocument();
  });

  it("permite entrar si el usuario tiene el rol necesario", () => {
    mockAuthValue = {
      token: "token-admin",
      user: { id: 1, email: "admin@pelis.com", role: "admin" },
      loadingSession: false,
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn(),
    };

    renderAdminRoute();

    expect(screen.getByText(/dashboard admin/i)).toBeInTheDocument();
  });

  it("redirige a mi perfil si el usuario no tiene el rol necesario", () => {
    mockAuthValue = {
      token: "token-user",
      user: { id: 3, email: "user@pelis.com", role: "user" },
      loadingSession: false,
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn(),
    };

    renderAdminRoute();

    expect(screen.getByText(/mi perfil/i)).toBeInTheDocument();
  });
});
