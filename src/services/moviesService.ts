import type {
  TmdbMovie,
  TmdbMovieListResponse,
  TmdbGenre,
  TmdbGenreListResponse,
} from "../types/movie";

const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const TMDB_API_KEY = "8df8b677f127b64d36d39f7ec44a8f9a";
const TMDB_LANG = "es-ES";
export const TMDB_IMG_BASE = "https://image.tmdb.org/t/p/w500";
const SAFE_CERTIFICATION_COUNTRY = "ES";
const SAFE_CERTIFICATION_LIMIT = "12";
const BLOCKED_CONTENT_WORDS = [
  "adulto",
  "adulta",
  "erotico",
  "erotica",
  "onlyfans",
  "porn",
  "porno",
  "sexual",
  "sexo",
  "xxx",
];

// peticion generica a TMDB
async function tmdbFetch<T>(endpoint: string): Promise<T> {
  const separator = endpoint.includes("?") ? "&" : "?";
  const url = `${TMDB_BASE_URL}${endpoint}${separator}api_key=${TMDB_API_KEY}&language=${TMDB_LANG}`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Error ${response.status} al consultar TMDB`);
  }

  return (await response.json()) as T;
}

// normalizo texto para comparar sin mayusculas ni tildes
function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

// filtro peliculas para evitar contenido adulto o palabras bloqueadas
function isSafeMovie(movie: TmdbMovie): boolean {
  if (movie.adult) return false;

  const searchableText = normalizeText(
    [movie.title, movie.overview].filter(Boolean).join(" "),
  );

  return !BLOCKED_CONTENT_WORDS.some((word) => searchableText.includes(word));
}

// saco varias paginas de peliculas populares
export async function getPopularMovies(): Promise<TmdbMovie[]> {
  const pages = [1, 2, 3];
  const requests = pages.map((page) =>
    tmdbFetch<TmdbMovieListResponse>(
      `/discover/movie?include_adult=false&certification_country=${SAFE_CERTIFICATION_COUNTRY}&certification.lte=${SAFE_CERTIFICATION_LIMIT}&sort_by=popularity.desc&page=${page}`
    )
  );
  const responses = await Promise.all(requests);
  return responses.flatMap((r) => r.results).filter(isSafeMovie);
}

// busco una pelicula concreta por su id
export async function getMovieById(id: number): Promise<TmdbMovie> {
  const movie = await tmdbFetch<TmdbMovie>(`/movie/${id}`);

  if (!isSafeMovie(movie)) {
    throw new Error("Pelicula no disponible.");
  }

  return movie;
}

// obtengo los generos de peliculas
export async function getGenres(): Promise<TmdbGenre[]> {
  const data = await tmdbFetch<TmdbGenreListResponse>("/genre/movie/list");
  return data.genres;
}

// preparo la url completa del poster
export function getPosterUrl(posterPath: string | null): string | null {
  if (!posterPath) return null;
  return `${TMDB_IMG_BASE}${posterPath}`;
}
