import { describe, it, expect, vi, beforeEach } from "vitest";
import { getPopularMovies, getMovieById, getGenres } from "./moviesService";

const mockMovies = {
  page: 1,
  results: [
    { id: 1, title: "El Padrino", overview: "Test", release_date: "1972-03-15", vote_average: 9.2, poster_path: "/test.jpg", genre_ids: [18] },
    { id: 2, title: "Pulp Fiction", overview: "Test", release_date: "1994-10-14", vote_average: 8.9, poster_path: "/test2.jpg", genre_ids: [53] },
  ],
  total_pages: 1,
  total_results: 2,
};

const mockGenres = {
  genres: [
    { id: 18, name: "Drama" },
    { id: 53, name: "Suspense" },
  ],
};

const mockFetch = vi.fn();
globalThis.fetch = mockFetch;

beforeEach(() => {
  mockFetch.mockReset();
});

describe("moviesService (TMDB)", () => {
  it("getPopularMovies devuelve un array de peliculas", async () => {
    const mockResponse = { ok: true, json: async () => mockMovies };
    mockFetch
      .mockResolvedValueOnce(mockResponse)
      .mockResolvedValueOnce(mockResponse)
      .mockResolvedValueOnce(mockResponse);

    const result = await getPopularMovies();

    expect(result).toHaveLength(6);
    expect(result[0].title).toBe("El Padrino");
    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining("/discover/movie"),
    );
  });

  it("getPopularMovies lanza error cuando la respuesta no es ok", async () => {
    const errorResponse = { ok: false, status: 401 };
    mockFetch
      .mockResolvedValueOnce(errorResponse)
      .mockResolvedValueOnce(errorResponse)
      .mockResolvedValueOnce(errorResponse);

    await expect(getPopularMovies()).rejects.toThrow("Error 401");
  });

  it("getMovieById devuelve una pelicula concreta", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockMovies.results[0],
    });

    const result = await getMovieById(1);

    expect(result.title).toBe("El Padrino");
    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining("/movie/1"),
    );
  });

  it("getGenres devuelve la lista de generos", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockGenres,
    });

    const result = await getGenres();

    expect(result).toHaveLength(2);
    expect(result[0].name).toBe("Drama");
    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining("/genre/movie/list"),
    );
  });
});
