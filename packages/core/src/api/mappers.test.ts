import { describe, expect, it } from 'vitest';
import { toMovie, toTvShow, toTvShowDetails } from './mappers';
import { isMovie, isTvShow, type Media } from './models';

const base = { id: 1, overview: '', poster_path: null, backdrop_path: null, vote_average: 8 };
const rawShow = { ...base, name: 'Star Trek', first_air_date: '1966-09-08' };

describe('mappers', () => {
  it('tags movies and TV shows, even when they share an id', () => {
    const movie: Media = toMovie({ ...base, title: 'Alien', release_date: '1979-05-25' });
    const show: Media = toTvShow(rawShow);

    expect(movie).toMatchObject({ type: 'movie', title: 'Alien', year: '1979' });
    expect(show).toMatchObject({ type: 'tv', title: 'Star Trek', year: '1966' });
    expect([movie, show].filter(isMovie)).toEqual([movie]);
    expect([movie, show].filter(isTvShow)).toEqual([show]);
  });

  it('treats an empty date as unknown', () => {
    expect(toMovie({ ...base, title: 'Untitled', release_date: '' }).year).toBeNull();
  });

  it('puts specials last and drops empty seasons', () => {
    const seasons = [0, 1, 2, 3].map((n) => ({
      season_number: n,
      name: `Season ${n}`,
      episode_count: n === 3 ? 0 : 5,
    }));
    const show = toTvShowDetails({ ...rawShow, genres: [], seasons });
    expect(show.seasons.map((season) => season.number)).toEqual([1, 2, 0]);
  });
});
