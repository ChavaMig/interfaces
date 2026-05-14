import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import type { TmdbMovie } from "../types/movie";
import { getMovieById, getPosterUrl } from "../services/moviesService";
import { useAuth } from "../auth/AuthContext";

export default function MovieDetailPage() {
  const { user } = useAuth();
  const { id } = useParams<{ id: string }>();
  const [movie, setMovie] = useState<TmdbMovie | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;

    getMovieById(Number(id))
      .then((data) => {
        setMovie(data);
        setLoading(false);
      })
      .catch(() => {
        setError("No se pudo cargar la pelicula.");
        setLoading(false);
      });
  }, [id]);

  if (loading) return <p style={{ textAlign: "center", marginTop: "30px", color: "#9ca3af" }}>Cargando pelicula...</p>;
  if (error) return <p style={{ textAlign: "center", marginTop: "30px", color: "#ef4444" }}>{error}</p>;
  if (!movie) return <p style={{ textAlign: "center", marginTop: "30px", color: "#9ca3af" }}>Pelicula no encontrada.</p>;

  const poster = getPosterUrl(movie.poster_path);
  const role = String(user?.role ?? "").toLowerCase();
  const isEditor = role === "editor";
  const backTo = role === "admin" ? "/admin" : role === "editor" ? "/editor" : "/dashboard";

  return (
    <div
      style={{
        maxWidth: "800px",
        margin: "40px auto",
        background: "#1a1d2e",
        borderRadius: "16px",
        border: "1px solid #2d3348",
        padding: "36px",
        fontFamily: "system-ui",
      }}
    >
      <Link to={backTo} style={{ color: "#3b82f6", textDecoration: "none", fontSize: "0.95rem" }}>
        Volver al catalogo
      </Link>

      <div style={{ display: "flex", gap: "30px", marginTop: "20px", flexWrap: "wrap" }}>
        {poster && (
          <img
            src={poster}
            alt={movie.title}
            style={{
              width: "250px",
              height: "375px",
              objectFit: "cover",
              borderRadius: "12px",
              flexShrink: 0,
            }}
          />
        )}
        <div style={{ flex: 1, minWidth: "250px" }}>
          <h1 style={{ color: "#e5e7eb", marginTop: 0, marginBottom: "12px" }}>{movie.title}</h1>

          {isEditor ? (
            <p style={{ color: "#6b7280", fontSize: "0.9rem", margin: "0 0 12px 0" }}>
              ID TMDB: {movie.id}
            </p>
          ) : null}

          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "16px" }}>
            {movie.genres?.map((genre) => (
              <span
                key={genre.id}
                style={{
                  background: "#111827",
                  color: "#3b82f6",
                  padding: "4px 12px",
                  borderRadius: "20px",
                  fontSize: "0.85rem",
                  fontWeight: 500,
                  border: "1px solid #374151",
                }}
              >
                {genre.name}
              </span>
            ))}
          </div>

          <p style={{ color: "#9ca3af", fontSize: "0.95rem", margin: "8px 0" }}>
            Estreno: {movie.release_date}
          </p>
          <p style={{ color: "#f59e0b", fontSize: "0.95rem", margin: "8px 0" }}>
            Puntuacion: {movie.vote_average?.toFixed(1)} / 10
          </p>
          {movie.runtime && (
            <p style={{ color: "#9ca3af", fontSize: "0.95rem", margin: "8px 0" }}>
              Duracion: {movie.runtime} minutos
            </p>
          )}

          <h3 style={{ color: "#e5e7eb", marginTop: "24px", marginBottom: "8px" }}>Sinopsis</h3>
          <p style={{ color: "#6b7280", lineHeight: "1.6" }}>
            {movie.overview || "Sin descripcion disponible."}
          </p>
        </div>
      </div>
    </div>
  );
}
