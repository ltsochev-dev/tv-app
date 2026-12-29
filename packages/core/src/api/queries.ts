import { keepPreviousData, queryOptions } from '@tanstack/react-query';
import { tmdbGet } from './client';
import {
  toEpisodes,
  toMovie,
  toMovieDetails,
  toTvShow,
  toTvShowDetails,
  type RawMovie,
  type RawMovieDetails,
  type RawPage,
  type RawSeason,
  type RawTvShow,
  type RawTvShowDetails,
} from './mappers';
import type { MediaPage, MediaType } from './models';

// TMDB rejects requests beyond this page, even when it reports more.
const MAX_PAGE = 500;

const LISTS: Record<MediaType, { title: string; path: string }[]> = {
  movie: [
    { title: 'Trending movies', path: '/trending/movie/week' },
    { title: 'Popular movies', path: '/movie/popular' },
    { title: 'Top rated movies', path: '/movie/top_rated' },
    { title: 'Now playing', path: '/movie/now_playing' },
  ],
  tv: [
    { title: 'Trending TV shows', path: '/trending/tv/week' },
    { title: 'Popular TV shows', path: '/tv/popular' },
    { title: 'Top rated TV shows', path: '/tv/top_rated' },
    { title: 'On the air', path: '/tv/on_the_air' },
  ],
};

export const listsFor = (type: MediaType) => LISTS[type];

/** The only place that decides which model a TMDB list turns into. */
async function fetchPage(type: MediaType, path: string, signal: AbortSignal): Promise<MediaPage> {
  const convert = <T>(raw: RawPage<T>, items: MediaPage['items']): MediaPage => ({
    items,
    totalPages: Math.min(raw.total_pages, MAX_PAGE),
    totalItems: raw.total_results,
  });
  if (type === 'movie') {
    const raw = await tmdbGet<RawPage<RawMovie>>(path, signal);
    return convert(raw, raw.results.map(toMovie));
  }
  const raw = await tmdbGet<RawPage<RawTvShow>>(path, signal);
  return convert(raw, raw.results.map(toTvShow));
}

export const listQuery = (type: MediaType, path: string) =>
  queryOptions({
    queryKey: [type, 'list', path],
    queryFn: async ({ signal }) => (await fetchPage(type, path, signal)).items,
  });

export const searchQuery = (type: MediaType, query: string, page: number) =>
  queryOptions({
    queryKey: [type, 'search', query, page],
    queryFn: ({ signal }) => {
      const params = new URLSearchParams({ query, page: String(page), include_adult: 'false' });
      return fetchPage(type, `/search/${type}?${params.toString()}`, signal);
    },
    enabled: query !== '',
    // Keep showing the old results while the next ones load.
    placeholderData: keepPreviousData,
  });

export const movieQuery = (id: string) =>
  queryOptions({
    queryKey: ['movie', 'detail', id],
    queryFn: async ({ signal }) =>
      toMovieDetails(await tmdbGet<RawMovieDetails>(`/movie/${id}`, signal)),
  });

export const tvShowQuery = (id: string) =>
  queryOptions({
    queryKey: ['tv', 'detail', id],
    queryFn: async ({ signal }) =>
      toTvShowDetails(await tmdbGet<RawTvShowDetails>(`/tv/${id}`, signal)),
  });

export const episodesQuery = (id: string, season: number | undefined) =>
  queryOptions({
    queryKey: ['tv', 'episodes', id, season],
    queryFn: async ({ signal }) =>
      toEpisodes(await tmdbGet<RawSeason>(`/tv/${id}/season/${season}`, signal)),
    enabled: season !== undefined,
  });
