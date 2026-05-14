import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import Navigation from "./Navigation";

vi.mock("react-router-dom", async () => {
  const actual = (await vi.importActual("react-router-dom")) as any;
  return {
    ...actual,
    NavLink: ({ children }: { children: React.ReactNode }) => (
      <span>{children}</span>
    ),
  };
});

let mockAuthValue: any = {
  token: null,
  user: null,
  loadingSession: false,
  login: vi.fn(),
  register: vi.fn(),
  logout: vi.fn(),
};

vi.mock("../auth/AuthContext", () => ({
  useAuth: () => mockAuthValue,
}));

describe("Navigation", () => {
  it("muestra el boton de logout y llama logout cuando se hace click", async () => {
    const logout = vi.fn();
    mockAuthValue = {
      token: "fake",
      user: { email: "user@example.com", role: "user" },
      loadingSession: false,
      login: vi.fn(),
      register: vi.fn(),
      logout,
    };

    render(<Navigation />);

    const logoutButton = screen.getByRole("button", { name: /logout/i });
    await userEvent.click(logoutButton);

    expect(logout).toHaveBeenCalledTimes(1);
  });

  it("muestra enlaces de Login/Registro cuando no hay token", () => {
    mockAuthValue = {
      token: null,
      user: null,
      loadingSession: false,
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn(),
    };

    render(<Navigation />);

    expect(screen.getByText(/login/i)).toBeInTheDocument();
    expect(screen.getByText(/registro/i)).toBeInTheDocument();
  });
});
