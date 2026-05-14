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

type SortMode = "titulo-asc" | "titulo-desc" | "puntuacion-desc" | "puntuacion-asc";
type EditorialStatus = "pendiente" | "revisada" | "destacada";
type EditorialData = Record<string, { status: EditorialStatus; note: string }>;

export default function EditorDashboard() {
  const { user } = useAuth();
  const [movies, setMovies] = useState<TmdbMovie[]>([]);
  const [genres, setGenres] = useState<TmdbGenre[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [genreFilter, setGenreFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortMode, setSortMode] = useState<SortMode>("titulo-asc");
  const [editorialData, setEditorialData] = useState<EditorialData>({});
  const [currentPage, setCurrentPage] = useState(1);
  const storageKey = `pelis_editor_status_${String(user?.id ?? user?.email ?? "global")}`;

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
    const storedData = localStorage.getItem(storageKey);
    if (!storedData) {
      setEditorialData({});
      return;
    }

    try {
      setEditorialData(JSON.parse(storedData) as EditorialData);
    } catch {
      setEditorialData({});
    }
  }, [storageKey]);

  const handleQueryChange = (value: string) => { setQuery(value); setCurrentPage(1); };
  const handleGenreChange = (value: string) => { setGenreFilter(value); setCurrentPage(1); };
  const handleSortChange = (value: string) => {
    setSortMode(value as SortMode);
    setCurrentPage(1);
  };
  const handleStatusFilterChange = (value: string) => {
    setStatusFilter(value);
    setCurrentPage(1);
  };
  const saveEditorialData = (movieId: number, changes: Partial<{ status: EditorialStatus; note: string }>) => {
    const current = editorialData[String(movieId)] ?? { status: "pendiente", note: "" };
    const nextData = {
      ...editorialData,
      [String(movieId)]: { ...current, ...changes },
    };

    setEditorialData(nextData);
    localStorage.setItem(storageKey, JSON.stringify(nextData));
  };
  const getEditorialStatus = (movieId: number) => editorialData[String(movieId)]?.status ?? "pendiente";
  const getEditorialNote = (movieId: number) => editorialData[String(movieId)]?.note ?? "";

  const normalizedQuery = query.trim().toLowerCase();
  const filteredMovies = movies.filter((movie) => {
    if (genreFilter !== "all") {
      if (!movie.genre_ids?.includes(Number(genreFilter))) return false;
    }
    if (!normalizedQuery) return true;
    const searchableText = [movie.title, movie.overview, movie.release_date].join(" ").toLowerCase();
    return searchableText.includes(normalizedQuery);
  }).filter((movie) => {
    if (statusFilter === "all") return true;
    return getEditorialStatus(movie.id) === statusFilter;
  });

  const sortedMovies = [...filteredMovies].sort((a, b) => {
    if (sortMode === "titulo-asc") return a.title.localeCompare(b.title);
    if (sortMode === "titulo-desc") return b.title.localeCompare(a.title);
    const ra = a.vote_average ?? 0;
    const rb = b.vote_average ?? 0;
    if (sortMode === "puntuacion-desc") return rb - ra;
    return ra - rb;
  });

  const totalPages = Math.ceil(sortedMovies.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedMovies = sortedMovies.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  
  const pendingCount = movies.filter((movie) => getEditorialStatus(movie.id) === "pendiente").length;
  const reviewedCount = movies.filter((movie) => getEditorialStatus(movie.id) === "revisada").length;
  const featuredCount = movies.filter((movie) => getEditorialStatus(movie.id) === "destacada").length;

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
      <h2 style={{ color: "#e5e7eb", marginBottom: "20px" }}>Dashboard Editor</h2>

      <div style={{ display: "flex", gap: "16px", marginBottom: "24px", flexWrap: "wrap" }}>
        <div style={{ background: "#111827", padding: "16px 20px", borderRadius: "10px", border: "1px solid #2d3348", flex: 1, minWidth: "150px", textAlign: "center" }}>
          <p style={{ margin: 0, fontSize: "1.8rem", fontWeight: 700, color: "#9ca3af" }}>{pendingCount}</p>
          <p style={{ margin: 0, color: "#6b7280" }}>Pendientes</p>
        </div>
        <div style={{ background: "#111827", padding: "16px 20px", borderRadius: "10px", border: "1px solid #2d3348", flex: 1, minWidth: "150px", textAlign: "center" }}>
          <p style={{ margin: 0, fontSize: "1.8rem", fontWeight: 700, color: "#3b82f6" }}>{reviewedCount}</p>
          <p style={{ margin: 0, color: "#6b7280" }}>Revisadas</p>
        </div>
        <div style={{ background: "#111827", padding: "16px 20px", borderRadius: "10px", border: "1px solid #2d3348", flex: 1, minWidth: "150px", textAlign: "center" }}>
          <p style={{ margin: 0, fontSize: "1.8rem", fontWeight: 700, color: "#f59e0b" }}>{featuredCount}</p>
          <p style={{ margin: 0, color: "#6b7280" }}>Destacadas</p>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "20px", flexWrap: "wrap" }}>
        <input value={query} onChange={(e) => handleQueryChange(e.target.value)} placeholder="Buscar por titulo, descripcion..." style={{ ...inputStyle, flex: 1, minWidth: "220px" }} />
        <select value={genreFilter} onChange={(e) => handleGenreChange(e.target.value)} style={{ ...inputStyle, minWidth: "170px" }}>
          <option value="all">Todos los generos</option>
          {genres.map((genre) => (<option key={genre.id} value={genre.id}>{genre.name}</option>))}
        </select>
        <select value={sortMode} onChange={(e) => handleSortChange(e.target.value)} style={{ ...inputStyle, minWidth: "200px" }}>
          <option value="titulo-asc">Titulo A-Z</option>
          <option value="titulo-desc">Titulo Z-A</option>
          <option value="puntuacion-desc">Puntuacion (mayor primero)</option>
          <option value="puntuacion-asc">Puntuacion (menor primero)</option>
        </select>
        <select value={statusFilter} onChange={(e) => handleStatusFilterChange(e.target.value)} style={{ ...inputStyle, minWidth: "170px" }}>
          <option value="all">Todos los estados</option>
          <option value="pendiente">Pendientes</option>
          <option value="revisada">Revisadas</option>
          <option value="destacada">Destacadas</option>
        </select>
      </div>

      <p style={{ color: "#6b7280", marginBottom: "16px" }}>
        Mostrando {startIndex + 1}-{Math.min(startIndex + ITEMS_PER_PAGE, sortedMovies.length)} de {sortedMovies.length} peliculas
      </p>

      {paginatedMovies.length === 0 ? (
        <p style={{ color: "#6b7280" }}>No se encontraron peliculas.</p>
      ) : (
        paginatedMovies.map((movie) => (
          <div key={movie.id} style={{ marginBottom: "18px" }}>
            <MovieCard movie={movie} showMovieId />
            <div style={{ background: "#111827", border: "1px solid #2d3348", borderRadius: "10px", padding: "14px", display: "grid", gap: "10px" }}>
              <label htmlFor={`status-${movie.id}`} style={{ color: "#9ca3af", fontSize: "0.9rem" }}>Estado editorial</label>
              <select
                id={`status-${movie.id}`}
                value={getEditorialStatus(movie.id)}
                onChange={(e) => saveEditorialData(movie.id, { status: e.target.value as EditorialStatus })}
                style={inputStyle}
              >
                <option value="pendiente">Pendiente</option>
                <option value="revisada">Revisada</option>
                <option value="destacada">Destacada</option>
              </select>
              <label htmlFor={`note-${movie.id}`} style={{ color: "#9ca3af", fontSize: "0.9rem" }}>Nota editorial</label>
              <input
                id={`note-${movie.id}`}
                value={getEditorialNote(movie.id)}
                onChange={(e) => saveEditorialData(movie.id, { note: e.target.value })}
                placeholder="Ej. Buen cartel para promocionar este mes"
                style={inputStyle}
              />
            </div>
          </div>
        ))
      )}

      <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
    </div>
  );
}
