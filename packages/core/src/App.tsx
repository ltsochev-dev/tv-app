import { QueryClientProvider } from '@tanstack/react-query';
import { GetBoundingClientRectAdapter, init } from '@noriginmedia/norigin-spatial-navigation';
import { createHashRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { hasTmdbToken } from './api/client';
import { useIsConnected } from './api/connection';
import { queryClient } from './api/queryClient';
import { PlatformContext } from './platform/PlatformContext';
import type { Platform } from './platform/types';
import { BrowseScreen } from './screens/BrowseScreen';
import { MainLayout } from './screens/MainLayout';
import { MovieScreen } from './screens/MovieScreen';
import { OfflineScreen } from './screens/OfflineScreen';
import { PlayerScreen } from './screens/PlayerScreen';
import { SearchScreen } from './screens/SearchScreen';
import { TvShowScreen } from './screens/TvShowScreen';
import { Message } from './ui/Message';
import './ui/styles.css';

// Measures real positions, so focus stays correct inside scrolled rows.
init({ layoutAdapter: GetBoundingClientRectAdapter });

// Hash routing, because packaged TV apps are served from file:// with no server.
const router = createHashRouter([
  {
    element: <MainLayout />,
    children: [
      { path: '/', element: <BrowseScreen key="movie" type="movie" /> },
      { path: '/tv', element: <BrowseScreen key="tv" type="tv" /> },
      { path: '/search', element: <SearchScreen /> },
    ],
  },
  { path: '/movie/:id', element: <MovieScreen /> },
  { path: '/tv/:id', element: <TvShowScreen /> },
  { path: '/watch/movie/:id', element: <PlayerScreen /> },
  { path: '/watch/tv/:id/:season/:episode', element: <PlayerScreen /> },
]);

export function App({ platform }: { platform: Platform }) {
  const isConnected = useIsConnected();

  if (!hasTmdbToken) {
    return (
      <Message title="TMDB token missing">
        Copy .env.example to .env, set VITE_TMDB_TOKEN and restart.
      </Message>
    );
  }

  return (
    <PlatformContext value={platform}>
      <QueryClientProvider client={queryClient}>
        {isConnected ? <RouterProvider router={router} /> : <OfflineScreen />}
      </QueryClientProvider>
    </PlatformContext>
  );
}
