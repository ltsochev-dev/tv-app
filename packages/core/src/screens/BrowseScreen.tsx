import { useEffect, useRef } from 'react';
import { useQueries, type UseQueryResult } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import {
  FocusContext,
  doesFocusableExist,
  setFocus,
  useFocusable,
} from '@noriginmedia/norigin-spatial-navigation';
import { imageUrl } from '../api/images';
import type { Media, MediaType } from '../api/models';
import { listQuery, listsFor } from '../api/queries';
import { PosterCard } from '../ui/PosterCard';
import { Row } from '../ui/Row';
import { TOP_NAV_KEY } from '../ui/TopNav';
import { detailsPath } from './paths';

const cardKey = (path: string, id: number) => `card:${path}:${id}`;

// Survives unmounting, so Back returns to the poster that was opened.
const lastOpened: Record<MediaType, string | null> = { movie: null, tv: null };

interface MediaRowProps {
  title: string;
  path: string;
  result: UseQueryResult<Media[]>;
}

function MediaRow({ title, path, result }: MediaRowProps) {
  const navigate = useNavigate();
  const { data, isPending, isError } = result;

  if (!data?.length) {
    return (
      <section className="row">
        <h2 className="row__title">{title}</h2>
        <div className="row__items row__status">
          {isPending ? 'Loading…' : isError ? 'Could not load this row.' : 'Nothing here yet.'}
        </div>
      </section>
    );
  }

  return (
    <Row title={title} focusKey={`row:${path}`}>
      {data.map((media) => (
        <PosterCard
          key={media.id}
          focusKey={cardKey(path, media.id)}
          title={media.title}
          image={imageUrl(media.posterPath, 'w342')}
          onSelect={() => {
            lastOpened[media.type] = cardKey(path, media.id);
            void navigate(detailsPath(media));
          }}
        />
      ))}
    </Row>
  );
}

/** Focuses the last opened poster, or the first one. Never moves focus after that. */
function useInitialFocus(type: MediaType, firstCard: string | null) {
  const done = useRef(false);

  useEffect(() => {
    if (done.current) return;
    const last = lastOpened[type];
    const target = last && doesFocusableExist(last) ? last : firstCard;
    done.current = target !== null;
    // Until a row loads, and if none do, the header is still usable.
    void setFocus(target ?? TOP_NAV_KEY);
  }, [type, firstCard]);

  useEffect(
    () => () => {
      done.current = false;
    },
    [],
  );
}

export function BrowseScreen({ type }: { type: MediaType }) {
  const { ref, focusKey } = useFocusable<object, HTMLElement>({ focusKey: `browse:${type}` });
  const lists = listsFor(type);
  const results = useQueries({ queries: lists.map((list) => listQuery(type, list.path)) });

  const rows = lists.flatMap((list, index) => {
    const result = results[index];
    return result ? [{ ...list, result }] : [];
  });
  // Wait for earlier rows, so focus starts at the top whatever order they load in.
  const firstRow = rows.find((row) => row.result.isPending || row.result.data?.length);
  const firstMedia = firstRow?.result.data?.[0];
  useInitialFocus(type, firstRow && firstMedia ? cardKey(firstRow.path, firstMedia.id) : null);

  return (
    <FocusContext value={focusKey}>
      <main ref={ref} className="section">
        {rows.map((row) => (
          <MediaRow key={row.path} title={row.title} path={row.path} result={row.result} />
        ))}
        <footer className="section__footer">
          This product uses the TMDB API but is not endorsed or certified by TMDB.
        </footer>
      </main>
    </FocusContext>
  );
}
