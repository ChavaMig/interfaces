import type { TmdbMovie } from "../types/movie";
import { getPosterUrl } from "../services/moviesService";
import { Link } from "react-router-dom";

// tarjeta reutilizable para mostrar una pelicula en los listados
export default function MovieCard({
  movie,
  showMovieId = false,
}: {
  movie: TmdbMovie;
  showMovieId?: boolean;
}) {
  const poster = getPosterUrl(movie.poster_path);

  return (
    <Link
      to={`/movies/${movie.id}`}
      style={{ textDecoration: "none", color: "inherit" }}
    >
      <div
        style={{
          background: "#1a1d2e",
          borderRadius: "12px",
          border: "1px solid #2d3348",
          padding: "16px",
          marginBottom: "12px",
          display: "flex",
          gap: "16px",
          alignItems: "flex-start",
          cursor: "pointer",
          transition: "border-color 0.2s",
        }}
        onMouseEnter={(e) => (e.currentTarget.style.borderColor = "#3b82f6")}
        onMouseLeave={(e) => (e.currentTarget.style.borderColor = "#2d3348")}
      >
        {poster && (
          <img
            src={poster}
            alt={movie.title}
            style={{
              width: "90px",
              height: "135px",
              objectFit: "cover",
              borderRadius: "8px",
              flexShrink: 0,
            }}
          />
        )}
        <div>
          <h3 style={{ margin: "0 0 6px 0", color: "#e5e7eb" }}>
            {movie.title}
          </h3>
          {showMovieId ? (
            <p style={{ margin: "0 0 4px 0", color: "#6b7280", fontSize: "0.8rem" }}>
              ID TMDB: {movie.id}
            </p>
          ) : null}
          <p style={{ margin: "4px 0", color: "#9ca3af", fontSize: "0.9rem" }}>
            {movie.release_date?.slice(0, 4)} - {movie.vote_average?.toFixed(1)}
          </p>
          <p style={{ margin: "6px 0 0 0", color: "#6b7280", fontSize: "0.85rem", lineHeight: "1.4" }}>
            {movie.overview
              ? movie.overview.length > 140
                ? movie.overview.slice(0, 140) + "..."
                : movie.overview
              : "Sin descripcion disponible."}
          </p>
        </div>
      </div>
    </Link>
  );
}
