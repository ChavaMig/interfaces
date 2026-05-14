import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";

// compruebo que haya sesion antes de entrar a rutas privadas
export default function RequireAuth({ children }: { children: ReactNode }) {
  const { token, loadingSession } = useAuth();
  const location = useLocation();

  if (loadingSession) {
    return <p style={{ textAlign: "center", marginTop: "30px" }}>
      Cargando sesion...</p>;
  }

  if (!token) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <>{children}</>;
}
