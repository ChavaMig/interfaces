import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import RequireAuth from "./RequireAuth";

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

function renderPrivateRoute() {
  return render(
    <MemoryRouter initialEntries={["/privada"]}>
      <Routes>
        <Route
          path="/privada"
          element={
            <RequireAuth>
              <p>Contenido privado</p>
            </RequireAuth>
          }
        />
        <Route path="/login" element={<p>Pagina login</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("RequireAuth", () => {
  it("muestra cargando mientras se comprueba la sesion", () => {
    mockAuthValue = {
      token: null,
      user: null,
      loadingSession: true,
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn(),
    };

    renderPrivateRoute();

    expect(screen.getByText(/cargando sesion/i)).toBeInTheDocument();
  });

  it("redirige a login si no hay token", () => {
    mockAuthValue = {
      token: null,
      user: null,
      loadingSession: false,
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn(),
    };

    renderPrivateRoute();

    expect(screen.getByText(/pagina login/i)).toBeInTheDocument();
  });

  it("muestra el contenido protegido si hay token", () => {
    mockAuthValue = {
      token: "token-user",
      user: { id: 3, email: "user@pelis.com", role: "user" },
      loadingSession: false,
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn(),
    };

    renderPrivateRoute();

    expect(screen.getByText(/contenido privado/i)).toBeInTheDocument();
  });
});
