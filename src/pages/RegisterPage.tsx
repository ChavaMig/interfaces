import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Las contrasenas no coinciden.");
      return;
    }

    setLoading(true);

    try {
      await register({ email, password });
      navigate("/me", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo registrar el usuario.");
    } finally {
      setLoading(false);
    }
  }

  const inputStyle = {
    padding: "10px 12px",
    backgroundColor: "#111827",
    border: "1px solid #374151",
    borderRadius: "8px",
    color: "#e5e7eb",
    fontSize: "1rem",
  };

  return (
    <div
      style={{
        maxWidth: "420px",
        margin: "40px auto",
        background: "#1a1d2e",
        borderRadius: "12px",
        border: "1px solid #2d3348",
        padding: "28px",
      }}
    >
      <h2 style={{ marginBottom: "18px", color: "#e5e7eb" }}>Registro</h2>
      <form onSubmit={handleSubmit} style={{ display: "grid", gap: "12px" }}>
        <label htmlFor="email" style={{ color: "#9ca3af" }}>Email</label>
        <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required style={inputStyle} />

        <label htmlFor="password" style={{ color: "#9ca3af" }}>Contrasena</label>
        <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} style={inputStyle} />

        <label htmlFor="confirm-password" style={{ color: "#9ca3af" }}>Repite contrasena</label>
        <input id="confirm-password" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required minLength={6} style={inputStyle} />

        {error && <p style={{ color: "#ef4444" }}>{error}</p>}

        <button
          type="submit"
          disabled={loading}
          style={{
            backgroundColor: "#3b82f6",
            color: "white",
            border: "none",
            padding: "10px 16px",
            borderRadius: "8px",
            cursor: "pointer",
            fontSize: "1rem",
            fontWeight: 500,
          }}
        >
          {loading ? "Registrando..." : "Crear cuenta"}
        </button>
      </form>

      <p style={{ marginTop: "14px", color: "#9ca3af" }}>
        Ya tienes cuenta? <Link to="/login" style={{ color: "#3b82f6" }}>Inicia sesion</Link>
      </p>
    </div>
  );
}
