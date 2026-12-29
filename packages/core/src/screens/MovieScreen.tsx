import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router';
import { FocusContext, useFocusable } from '@noriginmedia/norigin-spatial-navigation';
import { imageUrl } from '../api/images';
import { movieQuery } from '../api/queries';
import { Button } from '../ui/Button';
import { DetailsHeader } from '../ui/DetailsHeader';
import { Message } from '../ui/Message';
import { watchPath } from './paths';
import { useBack } from './useBack';

export function MovieScreen() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { data: movie, isError } = useQuery(movieQuery(id));
  const { ref, focusKey, focusSelf } = useFocusable<object, HTMLElement>({ focusKey: 'movie' });
  useBack();

  useEffect(() => {
    if (movie) focusSelf();
  }, [movie, focusSelf]);

  return (
    <FocusContext value={focusKey}>
      <main ref={ref} className="screen details">
        {isError && <Message title="Could not load this movie">Press Back to return.</Message>}
        {movie && (
          <DetailsHeader
            title={movie.title}
            meta={[
              'Movie',
              movie.year,
              movie.runtimeMinutes ? `${movie.runtimeMinutes} min` : null,
              movie.genres.join(', '),
            ]}
            overview={movie.overview}
            backdrop={imageUrl(movie.backdropPath, 'w1280')}
          >
            <Button label="Play" onSelect={() => void navigate(watchPath({ type: 'movie', id }))} />
            <Button label="Back" onSelect={() => void navigate(-1)} />
          </DetailsHeader>
        )}
      </main>
    </FocusContext>
  );
}
