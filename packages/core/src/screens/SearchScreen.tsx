import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate, useSearchParams } from 'react-router';
import {
  FocusContext,
  doesFocusableExist,
  setFocus,
  useFocusable,
} from '@noriginmedia/norigin-spatial-navigation';
import { imageUrl } from '../api/images';
import type { Media, MediaType } from '../api/models';
import { searchQuery } from '../api/queries';
import { useTyping } from '../input/useTyping';
import { Chip } from '../ui/Chip';
import { Focusable } from '../ui/Focusable';
import { OnScreenKeyboard } from '../ui/OnScreenKeyboard';
import { Pagination } from '../ui/Pagination';
import { PosterCard } from '../ui/PosterCard';
import { detailsPath } from './paths';

const DEBOUNCE_MS = 400;
const MAX_LENGTH = 60;

const TYPES: { type: MediaType; label: string }[] = [
  { type: 'movie', label: 'Movies' },
  { type: 'tv', label: 'TV shows' },
];

const resultKey = (media: Media) => `result:${media.type}:${media.id}`;

// Survives unmounting, so Back from a movie returns to the same result.
let lastSelectedResult: string | null = null;

function Results({ items }: { items: Media[] }) {
  const navigate = useNavigate();
  const { ref, focusKey } = useFocusable<object, HTMLDivElement>({ focusKey: 'results' });

  return (
    <FocusContext value={focusKey}>
      <div ref={ref} className="search__grid">
        {items.map((media) => (
          <PosterCard
            key={`${media.type}:${media.id}`}
            focusKey={resultKey(media)}
            title={media.title}
            image={imageUrl(media.posterPath, 'w342')}
            onSelect={() => {
              lastSelectedResult = resultKey(media);
              void navigate(detailsPath(media));
            }}
          />
        ))}
      </div>
    </FocusContext>
  );
}

function TypeFilter({
  current,
  onChange,
}: {
  current: MediaType;
  onChange: (type: MediaType) => void;
}) {
  const { ref, focusKey } = useFocusable<object, HTMLDivElement>({ focusKey: 'search:type' });

  return (
    <FocusContext value={focusKey}>
      <div ref={ref} className="search__types">
        {TYPES.map(({ type, label }) => (
          <Chip
            key={type}
            label={label}
            focusKey={`search:type:${type}`}
            selected={type === current}
            onSelect={() => onChange(type)}
          />
        ))}
      </div>
    </FocusContext>
  );
}

export function SearchScreen() {
  // The URL holds the submitted search, so it survives opening a movie and going back.
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const type: MediaType = params.get('type') === 'tv' ? 'tv' : 'movie';
  const page = Math.max(1, Math.floor(Number(params.get('page'))) || 1);
  const [text, setText] = useState(query);

  const { data, isError, isPlaceholderData } = useQuery(searchQuery(type, query, page));
  const { ref, focusKey } = useFocusable<object, HTMLElement>({ focusKey: 'search' });
  const items = query && data ? data.items : [];
  const firstKey = items[0] ? resultKey(items[0]) : null;

  const append = (character: string) =>
    // No leading or double spaces: they don't change the search.
    setText((old) =>
      character === ' ' && (old === '' || old.endsWith(' '))
        ? old
        : (old + character).slice(0, MAX_LENGTH),
    );
  const deleteLast = () => setText((old) => old.slice(0, -1));

  useTyping({
    onCharacter: (character) => {
      append(character);
      // Moves off the on-screen keys, so a physical Enter doesn't press one of them.
      void setFocus('search:field');
    },
    onDelete: () => {
      if (text === '') return false;
      deleteLast();
      void setFocus('search:field');
      return true;
    },
  });

  // Search once typing pauses. A new query always starts at page 1.
  useEffect(() => {
    const next = text.trim();
    if (next === query) return;
    const timer = setTimeout(
      () => setParams({ q: next, type }, { replace: true }),
      DEBOUNCE_MS,
    );
    return () => clearTimeout(timer);
  }, [text, query, type, setParams]);

  useEffect(() => {
    const restore = lastSelectedResult && doesFocusableExist(lastSelectedResult);
    void setFocus(restore && lastSelectedResult ? lastSelectedResult : 'keyboard');
  }, []);

  // After a page change, the button that was pressed may be gone: focus the new results.
  const pageChanged = useRef(false);
  useEffect(() => {
    if (!pageChanged.current || isPlaceholderData) return;
    if (firstKey) void setFocus(firstKey);
    else if (isError) void setFocus('keyboard');
    else return;
    pageChanged.current = false;
  }, [page, firstKey, isPlaceholderData, isError]);

  const changePage = (next: number) => {
    if (isPlaceholderData) return;
    pageChanged.current = true;
    setParams({ q: query, type, page: String(next) }, { replace: true });
  };

  const noun = type === 'tv' ? 'TV shows' : 'movies';
  let status: string;
  if (!query) status = 'Type a title to search.';
  else if (isError) status = 'Search failed. Please try again.';
  else if (!data) status = 'Searching…';
  else if (!items.length) status = `No ${noun} found for “${query}”.`;
  else status = `Found ${data.totalItems.toLocaleString()} for “${query}”`;

  return (
    <FocusContext value={focusKey}>
      <main ref={ref} className="section search">
        <Focusable
          className="search__field"
          label="Search field"
          focusKey="search:field"
          onSelect={() => void setFocus(items.length ? 'results' : 'keyboard')}
        >
          {text ? (
            <span className="search__text">{text}</span>
          ) : (
            <span className="search__placeholder">Search movies and TV shows</span>
          )}
        </Focusable>
        <div className="search__body">
          <div className="search__controls">
            <OnScreenKeyboard
              focusKey="keyboard"
              onCharacter={append}
              onDelete={deleteLast}
              onClear={() => setText('')}
            />
            <TypeFilter
              current={type}
              onChange={(next) => setParams({ q: query, type: next }, { replace: true })}
            />
          </div>
          <div className={`search__results${isPlaceholderData ? ' is-stale' : ''}`}>
            <p className="search__status">{status}</p>
            {items.length > 0 && data && (
              <>
                <Results items={items} />
                {data.totalPages > 1 && (
                  <Pagination page={page} totalPages={data.totalPages} onChange={changePage} />
                )}
              </>
            )}
          </div>
        </div>
      </main>
    </FocusContext>
  );
}
