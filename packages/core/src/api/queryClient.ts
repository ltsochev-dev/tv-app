import { QueryCache, QueryClient } from '@tanstack/react-query';
import { ApiError, NetworkError } from './client';
import { reportConnectionLost } from './connection';

export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    // Runs once per query, after its retries.
    onError: (error) => {
      if (error instanceof NetworkError) reportConnectionLost();
    },
  }),
  defaultOptions: {
    queries: {
      staleTime: 10 * 60 * 1000,
      gcTime: 30 * 60 * 1000,
      refetchOnWindowFocus: false,
      retry: (failures, error) => {
        // A bad token or missing movie won't fix itself; rate limits and 5xx might.
        const permanent =
          error instanceof ApiError && error.status < 500 && error.status !== 429;
        return !permanent && failures < 2;
      },
    },
  },
});
