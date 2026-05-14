export default function HomePage() {
  return (
    <div
      style={{
        maxWidth: "900px",
        margin: "40px auto",
        padding: "40px",
        background: "#1a1d2e",
        borderRadius: "16px",
        border: "1px solid #2d3348",
        textAlign: "center",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <img
        src="/logo.png"
        alt="PelisApp"
        style={{ width: "80px", height: "80px", marginBottom: "20px" }}
      />

      <h1 style={{ fontSize: "2.4rem", marginBottom: "20px", color: "#e5e7eb" }}>
        Bienvenido a PelisApp
      </h1>

      <p style={{ fontSize: "1.15rem", color: "#9ca3af", marginBottom: "30px" }}>
        Tu catalogo de peliculas favoritas. Inicia sesion para explorar.
      </p>

      <p style={{ fontSize: "1rem", color: "#3b82f6", fontWeight: "500" }}>
        Inicia sesion o registrate para acceder al catalogo.
      </p>
    </div>
  );
}
