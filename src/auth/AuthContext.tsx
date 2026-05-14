import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { ReactNode } from "react";
import type { AuthUser, LoginRequest, RegisterRequest } from "../types/auth";
import {
  clearToken,
  getToken,
  loginRequest,
  meRequest,
  registerRequest,
  saveToken,
} from "./authApi";

interface AuthContextValue {
  token: string | null;
  user: AuthUser | null;
  loadingSession: boolean;
  login: (payload: LoginRequest) => Promise<void>;
  register: (payload: RegisterRequest) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// proveedor para tener la sesion disponible en toda la app
export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(getToken());
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loadingSession, setLoadingSession] = useState(true);

  // cierre de sesion limpiando token y usuario
  const logout = useCallback(() => {
    clearToken();
    setToken(null);
    setUser(null);
  }, []);

  // login y carga del usuario actual
  const login = useCallback(async (payload: LoginRequest) => {
    const nextToken = await loginRequest(payload);
    saveToken(nextToken);
    setToken(nextToken);
    const me = await meRequest(nextToken);
    setUser(me);
  }, []);

  // registro y entrada automatica en la app
  const register = useCallback(async (payload: RegisterRequest) => {
    let nextToken: string;

    try {
      nextToken = await registerRequest(payload);
    } catch (err) {
      const message = err instanceof Error ? err.message : "";
      if (message !== "La API no devolvio token.") {
        throw err;
      }

      nextToken = await loginRequest({
        email: payload.email,
        password: payload.password,
      });
    }

    saveToken(nextToken);
    setToken(nextToken);
    const me = await meRequest(nextToken);
    setUser(me);
  }, []);

  // compruebo si habia una sesion guardada al abrir la app
  useEffect(() => {
    if (!token) {
      setLoadingSession(false);
      return;
    }

    meRequest(token)
      .then((me) => {
        setUser(me);
      })
      .catch(() => {
        logout();
      })
      .finally(() => {
        setLoadingSession(false);
      });
  }, [logout, token]);

  return (
    <AuthContext.Provider
      value={{ token, user, loadingSession, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// hook para usar el contexto de autenticacion
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth debe usarse dentro de <AuthProvider>");
  }
  return context;
}
