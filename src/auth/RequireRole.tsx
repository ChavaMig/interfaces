import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import type { AppRole } from "../types/auth";
import { useAuth } from "./AuthContext";

// compruebo el rol del usuario para las pantallas protegidas
export default function RequireRole({
  children,
  allowedRoles,
}: {
  children: ReactNode;
  allowedRoles: AppRole[];
}) {
  const { token, user } = useAuth();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  const role = String(user?.role ?? "").toLowerCase() as AppRole | "";
  const isAllowed = allowedRoles.includes(role as AppRole) || role === "admin";

  if (!isAllowed) {
    return <Navigate to="/me" replace />;
  }

  return <>{children}</>;
}
