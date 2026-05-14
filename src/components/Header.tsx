export default function Header() {
  return (
    <header
      style={{
        backgroundColor: "#111827",
        color: "#e5e7eb",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "12px",
        padding: "14px 0",
        fontSize: "1.6rem",
        fontWeight: 700,
        letterSpacing: "1px",
        borderBottom: "1px solid #1e293b",
      }}
    >
      <img src="/logo.png" alt="PelisApp" style={{ width: "36px", height: "36px" }} />
      PelisApp
    </header>
  );
}
