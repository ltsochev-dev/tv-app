/**
 * App models. Raw TMDB responses are converted to these in mappers.ts and never
 * leave api/. Every model carries `type`, so checking it (or using isMovie /
 * isTvShow) tells both you and TypeScript exactly what you have.
 */
export type MediaType = 'movie' | 'tv';

interface MediaBase {
  id: number;
  title: string;
  overview: string;
  posterPath: string | null;
  backdropPath: string | null;
  /** Release year, or the year a show first aired. */
  year: string | null;
  rating: number;
}

export interface Movie extends MediaBase {
  type: 'movie';
}

export interface TvShow extends MediaBase {
  type: 'tv';
}

export type Media = Movie | TvShow;

export interface MovieDetails extends Movie {
  genres: string[];
  runtimeMinutes: number | null;
}

export interface TvShowDetails extends TvShow {
  genres: string[];
  seasons: Season[];
}

export interface Season {
  number: number;
  name: string;
  episodeCount: number;
}

export interface Episode {
  number: number;
  season: number;
  title: string;
  stillPath: string | null;
}

export interface MediaPage {
  items: Media[];
  totalPages: number;
  totalItems: number;
}

/** Something that can be played: a whole movie, or one episode of a show. */
export type Playable =
  | { type: 'movie'; id: string }
  | { type: 'tv'; id: string; season: string; episode: string };

export const isMovie = <T extends { type: MediaType }>(
  media: T,
): media is Extract<T, { type: 'movie' }> => media.type === 'movie';

export const isTvShow = <T extends { type: MediaType }>(
  media: T,
): media is Extract<T, { type: 'tv' }> => media.type === 'tv';
