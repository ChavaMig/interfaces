export interface TmdbMovie {
  id: number;
  title: string;
  overview: string;
  release_date: string;
  vote_average: number;
  poster_path: string | null;
  genre_ids?: number[];
  genres?: TmdbGenre[];
  runtime?: number;
  popularity?: number;
  adult?: boolean;
}

export interface TmdbGenre {
  id: number;
  name: string;
}

export interface TmdbMovieListResponse {
  page: number;
  results: TmdbMovie[];
  total_pages: number;
  total_results: number;
}

export interface TmdbGenreListResponse {
  genres: TmdbGenre[];
}
