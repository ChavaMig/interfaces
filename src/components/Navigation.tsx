import { NavLink } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

// menu principal segun si hay usuario y segun su rol
export default function Navigation() {
  const { token, user, logout } = useAuth();
  const role = String(user?.role ?? "").toLowerCase();

  // estilo de los enlaces activos del menu
  const linkStyle = (isActive: boolean) => ({
    color: "#e5e7eb",
    textDecoration: "none",
    padding: "6px 14px",
    borderRadius: "6px",
    backgroundColor: isActive ? "rgba(59,130,246,0.3)" : "transparent",
    transition: "background-color 0.2s",
  });

  return (
    <nav
      style={{
        display: "flex",
        justifyContent: "center",
        gap: "24px",
        padding: "14px 0",
        backgroundColor: "#1a1d2e",
        fontSize: "16px",
        fontWeight: 500,
        borderBottom: "1px solid #2d3348",
        flexWrap: "wrap",
      }}
    >
      <NavLink to="/" style={({ isActive }) => linkStyle(isActive)}>
        Inicio
      </NavLink>

      {token ? (
        <>
          <NavLink to="/me" style={({ isActive }) => linkStyle(isActive)}>
            Mi Perfil
          </NavLink>

          {role === "admin" && (
            <NavLink to="/admin" style={({ isActive }) => linkStyle(isActive)}>
              Admin
            </NavLink>
          )}

          {role === "editor" && (
            <NavLink to="/editor" style={({ isActive }) => linkStyle(isActive)}>
              Editor
            </NavLink>
          )}

          {role === "user" && (
            <NavLink to="/dashboard" style={({ isActive }) => linkStyle(isActive)}>
              Peliculas
            </NavLink>
          )}

          <button
            onClick={logout}
            style={{
              backgroundColor: "transparent",
              color: "#9ca3af",
              border: "1px solid #374151",
              padding: "6px 14px",
              borderRadius: "6px",
              cursor: "pointer",
              fontSize: "16px",
            }}
          >
            Logout ({String(user?.email ?? "usuario")})
          </button>
        </>
      ) : (
        <>
          <NavLink to="/login" style={({ isActive }) => linkStyle(isActive)}>
            Login
          </NavLink>
          <NavLink to="/register" style={({ isActive }) => linkStyle(isActive)}>
            Registro
          </NavLink>
        </>
      )}
    </nav>
  );
}
