export default function Footer() {
  return (
    <footer
      style={{
        backgroundColor: "#111827",
        color: "rgba(255,255,255,0.5)",
        textAlign: "center",
        padding: "14px 0",
        fontSize: "0.9rem",
        borderTop: "1px solid #1e293b",
      }}
    >
      PelisApp {new Date().getFullYear()} - Proyecto DAM
    </footer>
  );
}
