import type { Media, Playable } from '../api/models';

export const HOME_PATH = '/';

export const detailsPath = (media: Media): string => `/${media.type}/${media.id}`;

export const watchPath = (item: Playable): string =>
  item.type === 'movie'
    ? `/watch/movie/${item.id}`
    : `/watch/tv/${item.id}/${item.season}/${item.episode}`;
