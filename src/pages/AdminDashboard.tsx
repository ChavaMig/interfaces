import { useEffect, useState } from "react";
import type { TmdbMovie, TmdbGenre } from "../types/movie";
import type { AuthUser } from "../types/auth";
import { getPopularMovies, getGenres } from "../services/moviesService";
import { useAuth } from "../auth/AuthContext";
import { adminUsersRequest } from "../auth/authApi";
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

export default function AdminDashboard() {
  const { token } = useAuth();
  const [movies, setMovies] = useState<TmdbMovie[]>([]);
  const [genres, setGenres] = useState<TmdbGenre[]>([]);
  const [users, setUsers] = useState<AuthUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [genreFilter, setGenreFilter] = useState("all");
  const [roleFilter, setRoleFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [currentPage, setCurrentPage] = useState(1);

  const handleQueryChange = (value: string) => { setQuery(value); setCurrentPage(1); };
  const handleGenreChange = (value: string) => { setGenreFilter(value); setCurrentPage(1); };
  const handleSortChange = (value: string) => { setSortOrder(value as "asc" | "desc"); setCurrentPage(1); };

  useEffect(() => {
    if (!token) return;

    Promise.all([getPopularMovies(), getGenres(), adminUsersRequest(token)])
      .then(([moviesData, genresData, usersData]) => {
        setMovies(moviesData);
        setGenres(genresData);
        setUsers(usersData);
        setLoading(false);
      })
      .catch(() => {
        setError("No se pudieron cargar los datos del dashboard.");
        setLoading(false);
      });
  }, [token]);

  const getGenreName = (id: number) => genres.find((g) => g.id === id)?.name ?? "";

  const normalizedQuery = query.trim().toLowerCase();

  const filteredMovies = movies.filter((movie) => {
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
  
  const visibleUsers = users.filter((user) => {
    if (roleFilter === "all") return true;
    return String(user.role ?? "").toLowerCase() === roleFilter;
  });
  const adminsCount = users.filter((user) => String(user.role ?? "").toLowerCase() === "admin").length;
  const editorsCount = users.filter((user) => String(user.role ?? "").toLowerCase() === "editor").length;
  const normalUsersCount = users.filter((user) => String(user.role ?? "").toLowerCase() === "user").length;

  if (loading) return <p style={{ textAlign: "center", marginTop: "30px", color: "#9ca3af" }}>Cargando dashboard...</p>;
  if (error) return <p style={{ textAlign: "center", marginTop: "30px", color: "#ef4444" }}>{error}</p>;

  return (
    <div
      style={{
        maxWidth: "960px",
        margin: "40px auto",
        background: "#1a1d2e",
        padding: "36px",
        borderRadius: "16px",
        border: "1px solid #2d3348",
        fontFamily: "system-ui",
      }}
    >
      <h2 style={{ color: "#e5e7eb", marginBottom: "20px" }}>Dashboard Admin</h2>

      <div style={{ display: "flex", gap: "16px", marginBottom: "24px", flexWrap: "wrap" }}>
        <div style={{ background: "#111827", padding: "16px 24px", borderRadius: "10px", border: "1px solid #2d3348", flex: 1, minWidth: "150px", textAlign: "center" }}>
          <p style={{ margin: 0, fontSize: "2rem", fontWeight: 700, color: "#3b82f6" }}>{movies.length}</p>
          <p style={{ margin: 0, color: "#6b7280" }}>Total peliculas</p>
        </div>
        <div style={{ background: "#111827", padding: "16px 24px", borderRadius: "10px", border: "1px solid #2d3348", flex: 1, minWidth: "150px", textAlign: "center" }}>
          <p style={{ margin: 0, fontSize: "2rem", fontWeight: 700, color: "#f59e0b" }}>{genres.length}</p>
          <p style={{ margin: 0, color: "#6b7280" }}>Generos</p>
        </div>
        <div style={{ background: "#111827", padding: "16px 24px", borderRadius: "10px", border: "1px solid #2d3348", flex: 1, minWidth: "150px", textAlign: "center" }}>
          <p style={{ margin: 0, fontSize: "2rem", fontWeight: 700, color: "#10b981" }}>
            {movies.length > 0 ? (movies.reduce((sum, m) => sum + m.vote_average, 0) / movies.length).toFixed(1) : "-"}
          </p>
          <p style={{ margin: 0, color: "#6b7280" }}>Rating medio</p>
        </div>
      </div>

      <h3 style={{ color: "#e5e7eb", margin: "28px 0 16px 0" }}>Gestion de usuarios</h3>

      <div style={{ display: "flex", gap: "16px", marginBottom: "18px", flexWrap: "wrap" }}>
        <div style={{ background: "#111827", padding: "14px 18px", borderRadius: "10px", border: "1px solid #2d3348", flex: 1, minWidth: "130px", textAlign: "center" }}>
          <p style={{ margin: 0, fontSize: "1.6rem", fontWeight: 700, color: "#e5e7eb" }}>{users.length}</p>
          <p style={{ margin: 0, color: "#6b7280" }}>Usuarios</p>
        </div>
        <div style={{ background: "#111827", padding: "14px 18px", borderRadius: "10px", border: "1px solid #2d3348", flex: 1, minWidth: "130px", textAlign: "center" }}>
          <p style={{ margin: 0, fontSize: "1.6rem", fontWeight: 700, color: "#3b82f6" }}>{adminsCount}</p>
          <p style={{ margin: 0, color: "#6b7280" }}>Admins</p>
        </div>
        <div style={{ background: "#111827", padding: "14px 18px", borderRadius: "10px", border: "1px solid #2d3348", flex: 1, minWidth: "130px", textAlign: "center" }}>
          <p style={{ margin: 0, fontSize: "1.6rem", fontWeight: 700, color: "#f59e0b" }}>{editorsCount}</p>
          <p style={{ margin: 0, color: "#6b7280" }}>Editores</p>
        </div>
        <div style={{ background: "#111827", padding: "14px 18px", borderRadius: "10px", border: "1px solid #2d3348", flex: 1, minWidth: "130px", textAlign: "center" }}>
          <p style={{ margin: 0, fontSize: "1.6rem", fontWeight: 700, color: "#10b981" }}>{normalUsersCount}</p>
          <p style={{ margin: 0, color: "#6b7280" }}>Users</p>
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "12px" }}>
        <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} style={{ ...inputStyle, minWidth: "170px" }}>
          <option value="all">Todos los roles</option>
          <option value="admin">Admin</option>
          <option value="editor">Editor</option>
          <option value="user">User</option>
        </select>
      </div>

      {visibleUsers.length === 0 ? (
        <p style={{ color: "#6b7280" }}>No hay usuarios con ese rol.</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: "28px" }}>
          <thead>
            <tr style={{ borderBottom: "2px solid #374151", textAlign: "left" }}>
              <th style={{ padding: "10px", color: "#9ca3af" }}>ID</th>
              <th style={{ padding: "10px", color: "#9ca3af" }}>Email</th>
              <th style={{ padding: "10px", color: "#9ca3af" }}>Rol</th>
            </tr>
          </thead>
          <tbody>
            {visibleUsers.map((user) => (
              <tr key={String(user.id)} style={{ borderBottom: "1px solid #1e293b" }}>
                <td style={{ padding: "10px", color: "#9ca3af" }}>{String(user.id ?? "-")}</td>
                <td style={{ padding: "10px", color: "#e5e7eb" }}>{String(user.email ?? "-")}</td>
                <td style={{ padding: "10px", color: "#3b82f6", fontWeight: 600 }}>{String(user.role ?? "-")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <h3 style={{ color: "#e5e7eb", margin: "28px 0 16px 0" }}>Control de peliculas</h3>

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
      </div>

      <p style={{ color: "#6b7280", marginBottom: "16px" }}>
        Mostrando {startIndex + 1}-{Math.min(startIndex + ITEMS_PER_PAGE, sortedMovies.length)} de {sortedMovies.length} peliculas
      </p>

      {sortedMovies.length === 0 ? (
        <p style={{ color: "#6b7280" }}>No se encontraron peliculas con ese criterio.</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: "2px solid #374151", textAlign: "left" }}>
              <th style={{ padding: "10px", color: "#9ca3af" }}>Titulo</th>
              <th style={{ padding: "10px", color: "#9ca3af" }}>Generos</th>
              <th style={{ padding: "10px", color: "#9ca3af" }}>Año</th>
              <th style={{ padding: "10px", color: "#9ca3af" }}>Rating</th>
            </tr>
          </thead>
          <tbody>
            {paginatedMovies.map((movie) => (
              <tr key={movie.id} style={{ borderBottom: "1px solid #1e293b" }}>
                <td style={{ padding: "10px", color: "#e5e7eb" }}>{movie.title}</td>
                <td style={{ padding: "10px", color: "#9ca3af", fontSize: "0.9rem" }}>
                  {movie.genre_ids?.map((gid) => getGenreName(gid)).filter(Boolean).join(", ")}
                </td>
                <td style={{ padding: "10px", color: "#9ca3af" }}>{movie.release_date?.slice(0, 4)}</td>
                <td style={{ padding: "10px", color: "#f59e0b" }}>{movie.vote_average?.toFixed(1)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
    </div>
  );
}
