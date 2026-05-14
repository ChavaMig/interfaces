export default function NotFoundPage() {
  return (
    <div
      style={{
        maxWidth: "700px",
        margin: "40px auto",
        background: "#1a1d2e",
        borderRadius: "12px",
        border: "1px solid #2d3348",
        padding: "24px",
        textAlign: "center",
      }}
    >
      <h2 style={{ color: "#e5e7eb" }}>404 - Pagina no encontrada</h2>
      <p style={{ color: "#9ca3af" }}>La ruta que buscas no existe.</p>
    </div>
  );
}
