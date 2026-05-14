import { useAuth } from "../auth/AuthContext";

export default function MePage() {
  const { user } = useAuth();

  const fieldStyle = {
    background: "#111827",
    padding: "14px 18px",
    borderRadius: "8px",
    border: "1px solid #2d3348",
  };

  return (
    <div
      style={{
        maxWidth: "500px",
        margin: "40px auto",
        background: "#1a1d2e",
        borderRadius: "12px",
        border: "1px solid #2d3348",
        padding: "32px",
        fontFamily: "system-ui",
      }}
    >
      <h2 style={{ color: "#e5e7eb", marginBottom: "24px" }}>Mi perfil</h2>

      <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        <div style={fieldStyle}>
          <p style={{ margin: 0, color: "#6b7280", fontSize: "0.85rem" }}>Email</p>
          <p style={{ margin: "4px 0 0 0", color: "#e5e7eb", fontSize: "1.05rem", fontWeight: 500 }}>
            {user?.email ?? "-"}
          </p>
        </div>

        <div style={fieldStyle}>
          <p style={{ margin: 0, color: "#6b7280", fontSize: "0.85rem" }}>Rol</p>
          <p style={{ margin: "4px 0 0 0", color: "#e5e7eb", fontSize: "1.05rem", fontWeight: 500 }}>
            {user?.role ?? "-"}
          </p>
        </div>

        <div style={fieldStyle}>
          <p style={{ margin: 0, color: "#6b7280", fontSize: "0.85rem" }}>ID</p>
          <p style={{ margin: "4px 0 0 0", color: "#e5e7eb", fontSize: "1.05rem", fontWeight: 500 }}>
            {user?.id ?? "-"}
          </p>
        </div>
      </div>
    </div>
  );
}
