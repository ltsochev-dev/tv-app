import { QueryClient } from '@tanstack/react-query';
import { ApiError } from './client';

export const queryClient = new QueryClient({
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
