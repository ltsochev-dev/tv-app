import { useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate, useParams, useSearchParams } from 'react-router';
import {
  FocusContext,
  doesFocusableExist,
  setFocus,
  useFocusable,
} from '@noriginmedia/norigin-spatial-navigation';
import { imageUrl } from '../api/images';
import type { Episode } from '../api/models';
import { episodesQuery, tvShowQuery } from '../api/queries';
import { Button } from '../ui/Button';
import { Chip } from '../ui/Chip';
import { DetailsHeader } from '../ui/DetailsHeader';
import { EpisodeCard } from '../ui/EpisodeCard';
import { Message } from '../ui/Message';
import { Row } from '../ui/Row';
import { watchPath } from './paths';
import { useBack } from './useBack';

const episodeKey = (showId: string, episode: Episode) =>
  `episode:${showId}:${episode.season}:${episode.number}`;

// Survives unmounting, so Back from the player returns to the same episode.
let lastPlayed: string | null = null;

export function TvShowScreen() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  // The chosen season is in the URL, so it survives opening an episode and going back.
  const [params, setParams] = useSearchParams();
  const { data: show, isError } = useQuery(tvShowQuery(id));
  const { ref, focusKey } = useFocusable<object, HTMLElement>({ focusKey: 'tv' });
  useBack();

  const requested = params.get('season');
  const season =
    show?.seasons.find((item) => String(item.number) === requested) ?? show?.seasons[0];
  const episodes = useQuery(episodesQuery(id, season?.number));
  const firstEpisode = episodes.data?.[0];

  const loaded = show !== undefined;
  const focused = useRef(false);
  useEffect(() => {
    if (!loaded || focused.current) return;
    focused.current = true;
    const restore = lastPlayed && doesFocusableExist(lastPlayed) ? lastPlayed : null;
    void setFocus(restore ?? 'tv:play');
    return () => {
      focused.current = false;
    };
  }, [loaded]);

  const play = (episode: Episode) => {
    lastPlayed = episodeKey(id, episode);
    void navigate(
      watchPath({
        type: 'tv',
        id,
        season: String(episode.season),
        episode: String(episode.number),
      }),
    );
  };

  let episodeStatus: string | null = null;
  if (!season) episodeStatus = 'No episodes listed yet.';
  else if (episodes.isError) episodeStatus = 'Could not load episodes.';
  else if (!episodes.data) episodeStatus = 'Loading…';

  return (
    <FocusContext value={focusKey}>
      <main ref={ref} className="screen details">
        {isError && <Message title="Could not load this TV show">Press Back to return.</Message>}
        {show && (
          <>
            <DetailsHeader
              title={show.title}
              meta={[
                'TV show',
                show.year,
                show.seasons.length === 1 ? '1 season' : `${show.seasons.length} seasons`,
                show.genres.join(', '),
              ]}
              overview={show.overview}
              backdrop={imageUrl(show.backdropPath, 'w1280')}
            >
              <Button
                label={firstEpisode ? `Play episode ${firstEpisode.number}` : 'Play'}
                focusKey="tv:play"
                onSelect={() => {
                  if (firstEpisode) play(firstEpisode);
                }}
              />
              <Button label="Back" onSelect={() => void navigate(-1)} />
            </DetailsHeader>
            {show.seasons.length > 0 && (
              <Row title="Seasons" focusKey="tv:seasons" className="row--chips">
                {show.seasons.map((item) => (
                  <Chip
                    key={item.number}
                    label={item.name}
                    selected={item.number === season?.number}
                    onSelect={() => setParams({ season: String(item.number) }, { replace: true })}
                  />
                ))}
              </Row>
            )}
            {episodeStatus ? (
              <div className="details__status">{episodeStatus}</div>
            ) : (
              <Row
                key={season?.number}
                title="Episodes"
                focusKey="tv:episodes"
                className="row--episodes"
              >
                {episodes.data?.map((episode) => (
                  <EpisodeCard
                    key={episode.number}
                    focusKey={episodeKey(id, episode)}
                    title={`${episode.number}. ${episode.title}`}
                    image={imageUrl(episode.stillPath, 'w300')}
                    onSelect={() => play(episode)}
                  />
                ))}
              </Row>
            )}
          </>
        )}
      </main>
    </FocusContext>
  );
}
