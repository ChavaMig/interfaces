import { useEffect, useState } from "react";
import type { TmdbMovie, TmdbGenre } from "../types/movie";
import { getPopularMovies, getGenres } from "../services/moviesService";
import { useAuth } from "../auth/AuthContext";
import MovieCard from "../components/MovieCard";
import Pagination from "../components/Pagination";

const ITEMS_PER_PAGE = 15;

const inputStyle = {
  padding: "12px 14px",
  borderRadius: "10px",
  border: "1px solid #374151",
  background: "#111827",
  color: "#e5e7eb",
  fontSize: "1rem",
};

export default function UserDashboard() {
  const { user } = useAuth();
  const [movies, setMovies] = useState<TmdbMovie[]>([]);
  const [genres, setGenres] = useState<TmdbGenre[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [genreFilter, setGenreFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);
  const [showOnlyFavorites, setShowOnlyFavorites] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const favoritesKey = `pelis_favorites_${String(user?.id ?? user?.email ?? "global")}`;

  useEffect(() => {
    Promise.all([getPopularMovies(), getGenres()])
      .then(([moviesData, genresData]) => {
        setMovies(moviesData);
        setGenres(genresData);
        setLoading(false);
      })
      .catch(() => {
        setError("No se pudieron cargar los datos de TMDB.");
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    const storedFavorites = localStorage.getItem(favoritesKey);
    if (!storedFavorites) {
      setFavoriteIds([]);
      return;
    }

    try {
      setFavoriteIds(JSON.parse(storedFavorites) as number[]);
    } catch {
      setFavoriteIds([]);
    }
  }, [favoritesKey]);

  const handleQueryChange = (value: string) => { setQuery(value); setCurrentPage(1); };
  const handleGenreChange = (value: string) => { setGenreFilter(value); setCurrentPage(1); };
  const handleSortChange = (value: string) => { setSortOrder(value as "asc" | "desc"); setCurrentPage(1); };
  const handleFavoritesFilterChange = () => {
    setShowOnlyFavorites((current) => !current);
    setCurrentPage(1);
  };
  const toggleFavorite = (movieId: number) => {
    const nextFavorites = favoriteIds.includes(movieId)
      ? favoriteIds.filter((id) => id !== movieId)
      : [...favoriteIds, movieId];

    setFavoriteIds(nextFavorites);
    localStorage.setItem(favoritesKey, JSON.stringify(nextFavorites));
  };

  const normalizedQuery = query.trim().toLowerCase();
  const filteredMovies = movies.filter((movie) => {
    if (showOnlyFavorites && !favoriteIds.includes(movie.id)) return false;
    if (genreFilter !== "all") {
      if (!movie.genre_ids?.includes(Number(genreFilter))) return false;
    }
    if (!normalizedQuery) return true;
    const searchableText = [movie.title, movie.overview, movie.release_date].join(" ").toLowerCase();
    return searchableText.includes(normalizedQuery);
  });

  const sortedMovies = [...filteredMovies].sort((a, b) => {
    const comparison = a.title.localeCompare(b.title);
    return sortOrder === "asc" ? comparison : -comparison;
  });

  const totalPages = Math.ceil(sortedMovies.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedMovies = sortedMovies.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  if (loading) return <p style={{ textAlign: "center", marginTop: "30px", color: "#9ca3af" }}>Cargando peliculas...</p>;
  if (error) return <p style={{ textAlign: "center", marginTop: "30px", color: "#ef4444" }}>{error}</p>;

  return (
    <div
      style={{
        maxWidth: "900px",
        margin: "40px auto",
        background: "#1a1d2e",
        padding: "36px",
        borderRadius: "16px",
        border: "1px solid #2d3348",
        fontFamily: "system-ui",
      }}
    >
      <h2 style={{ color: "#e5e7eb", marginBottom: "20px" }}>Catalogo de Peliculas</h2>

      <div style={{ display: "flex", gap: "16px", marginBottom: "24px", flexWrap: "wrap" }}>
        <div style={{ background: "#111827", padding: "16px 20px", borderRadius: "10px", border: "1px solid #2d3348", flex: 1, minWidth: "150px", textAlign: "center" }}>
          <p style={{ margin: 0, fontSize: "1.8rem", fontWeight: 700, color: "#3b82f6" }}>{movies.length}</p>
          <p style={{ margin: 0, color: "#6b7280" }}>Catalogo</p>
        </div>
        <div style={{ background: "#111827", padding: "16px 20px", borderRadius: "10px", border: "1px solid #2d3348", flex: 1, minWidth: "150px", textAlign: "center" }}>
          <p style={{ margin: 0, fontSize: "1.8rem", fontWeight: 700, color: "#f59e0b" }}>{favoriteIds.length}</p>
          <p style={{ margin: 0, color: "#6b7280" }}>Favoritas</p>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "20px", flexWrap: "wrap" }}>
        <input value={query} onChange={(e) => handleQueryChange(e.target.value)} placeholder="Buscar por titulo, descripcion..." style={{ ...inputStyle, flex: 1, minWidth: "220px" }} />
        <select value={genreFilter} onChange={(e) => handleGenreChange(e.target.value)} style={{ ...inputStyle, minWidth: "170px" }}>
          <option value="all">Todos los generos</option>
          {genres.map((genre) => (<option key={genre.id} value={genre.id}>{genre.name}</option>))}
        </select>
        <select value={sortOrder} onChange={(e) => handleSortChange(e.target.value)} style={{ ...inputStyle, minWidth: "100px" }}>
          <option value="asc">A-Z</option>
          <option value="desc">Z-A</option>
        </select>
        {query && (
          <button type="button" onClick={() => handleQueryChange("")} style={{ ...inputStyle, cursor: "pointer" }}>
            Limpiar
          </button>
        )}
        <button
          type="button"
          onClick={handleFavoritesFilterChange}
          style={{
            ...inputStyle,
            cursor: "pointer",
            borderColor: showOnlyFavorites ? "#f59e0b" : "#374151",
            color: showOnlyFavorites ? "#f59e0b" : "#e5e7eb",
          }}
        >
          {showOnlyFavorites ? "Ver todo" : "Ver favoritas"}
        </button>
      </div>

      <p style={{ color: "#6b7280", marginBottom: "16px" }}>
        Mostrando {startIndex + 1}-{Math.min(startIndex + ITEMS_PER_PAGE, sortedMovies.length)} de {sortedMovies.length} peliculas
      </p>

      {paginatedMovies.length === 0 ? (
        <p style={{ color: "#6b7280" }}>No se encontraron peliculas con ese criterio.</p>
      ) : (
        paginatedMovies.map((movie) => {
          const isFavorite = favoriteIds.includes(movie.id);

          return (
            <div key={movie.id} style={{ marginBottom: "18px" }}>
              <MovieCard movie={movie} />
              <button
                type="button"
                onClick={() => toggleFavorite(movie.id)}
                style={{
                  ...inputStyle,
                  width: "100%",
                  cursor: "pointer",
                  borderColor: isFavorite ? "#f59e0b" : "#374151",
                  color: isFavorite ? "#f59e0b" : "#e5e7eb",
                }}
              >
                {isFavorite ? "Quitar de favoritas" : "Anadir a favoritas"}
              </button>
            </div>
          );
        })
      )}

      <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
    </div>
  );
}
