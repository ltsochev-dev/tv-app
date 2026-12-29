import type { Episode, Movie, MovieDetails, Season, TvShow, TvShowDetails } from './models';

interface RawMedia {
  id: number;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
}

export interface RawMovie extends RawMedia {
  title: string;
  release_date?: string | null;
}

export interface RawTvShow extends RawMedia {
  name: string;
  first_air_date?: string | null;
}

export interface RawMovieDetails extends RawMovie {
  genres: { name: string }[];
  runtime: number | null;
}

export interface RawTvShowDetails extends RawTvShow {
  genres: { name: string }[];
  seasons: { season_number: number; name: string; episode_count: number }[];
}

export interface RawSeason {
  episodes: {
    episode_number: number;
    season_number: number;
    name: string;
    still_path: string | null;
  }[];
}

export interface RawPage<T> {
  results: T[];
  total_pages: number;
  total_results: number;
}

const toBase = (raw: RawMedia) => ({
  id: raw.id,
  overview: raw.overview,
  posterPath: raw.poster_path,
  backdropPath: raw.backdrop_path,
  rating: raw.vote_average,
});

// TMDB sends an empty string when the date is unknown.
const toYear = (date: string | null | undefined) => date?.slice(0, 4) || null;

export const toMovie = (raw: RawMovie): Movie => ({
  ...toBase(raw),
  type: 'movie',
  title: raw.title,
  year: toYear(raw.release_date),
});

export const toTvShow = (raw: RawTvShow): TvShow => ({
  ...toBase(raw),
  type: 'tv',
  title: raw.name,
  year: toYear(raw.first_air_date),
});

export const toMovieDetails = (raw: RawMovieDetails): MovieDetails => ({
  ...toMovie(raw),
  genres: raw.genres.map((genre) => genre.name),
  runtimeMinutes: raw.runtime || null,
});

export const toTvShowDetails = (raw: RawTvShowDetails): TvShowDetails => {
  const seasons: Season[] = raw.seasons
    .filter((season) => season.episode_count > 0)
    .map((season) => ({
      number: season.season_number,
      name: season.name,
      episodeCount: season.episode_count,
    }));
  return {
    ...toTvShow(raw),
    genres: raw.genres.map((genre) => genre.name),
    // Season 0 is "Specials". TMDB lists it first, but viewers expect it last.
    seasons: [
      ...seasons.filter((season) => season.number !== 0),
      ...seasons.filter((season) => season.number === 0),
    ],
  };
};

export const toEpisodes = (raw: RawSeason): Episode[] =>
  raw.episodes.map((episode) => ({
    number: episode.episode_number,
    season: episode.season_number,
    title: episode.name,
    stillPath: episode.still_path,
  }));
