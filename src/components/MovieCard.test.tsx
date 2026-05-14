import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import MovieCard from "./MovieCard";

const mockMovie = {
  id: 1,
  title: "El Padrino",
  overview: "La historia de la familia Corleone.",
  release_date: "1972-03-15",
  vote_average: 9.2,
  poster_path: "/test.jpg",
};

describe("MovieCard", () => {
  it("muestra el titulo de la pelicula", () => {
    render(
      <MemoryRouter>
        <MovieCard movie={mockMovie} />
      </MemoryRouter>,
    );
    const heading = screen.getByRole("heading", { name: "El Padrino" });
    expect(heading).toBeInTheDocument();
  });

  it("muestra el año extraido de release_date", () => {
    render(
      <MemoryRouter>
        <MovieCard movie={mockMovie} />
      </MemoryRouter>,
    );
    expect(screen.getByText(/1972/)).toBeInTheDocument();
  });

  it("muestra el rating", () => {
    render(
      <MemoryRouter>
        <MovieCard movie={mockMovie} />
      </MemoryRouter>,
    );
    expect(screen.getByText(/9.2/)).toBeInTheDocument();
  });

  it("muestra la descripcion recortada o completa", () => {
    render(
      <MemoryRouter>
        <MovieCard movie={mockMovie} />
      </MemoryRouter>,
    );
    expect(screen.getByText(/La historia de la familia Corleone/)).toBeInTheDocument();
  });

  it("muestra la imagen del poster", () => {
    render(
      <MemoryRouter>
        <MovieCard movie={mockMovie} />
      </MemoryRouter>,
    );
    const img = screen.getByAltText("El Padrino");
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute("src", "https://image.tmdb.org/t/p/w500/test.jpg");
  });

  it("muestra el id TMDB cuando showMovieId es true", () => {
    render(
      <MemoryRouter>
        <MovieCard movie={mockMovie} showMovieId />
      </MemoryRouter>,
    );
    expect(screen.getByText(/ID TMDB: 1/)).toBeInTheDocument();
  });
});
