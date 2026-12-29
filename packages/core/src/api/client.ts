const BASE_URL = 'https://api.themoviedb.org/3';
const TOKEN: string = (import.meta.env.VITE_TMDB_TOKEN ?? '').trim();

// TMDB issues two credentials: a long read access token (a JWT, sent as a Bearer
// header) and a short API key (sent as the `api_key` query parameter).
const isAccessToken = TOKEN.startsWith('eyJ');

export const hasTmdbToken = TOKEN !== '';

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number) {
    super(`TMDB request failed with status ${status}`);
    this.name = 'ApiError';
    this.status = status;
  }
}

/** The server could not be reached at all, as opposed to answering with an error. */
export class NetworkError extends Error {
  constructor() {
    super('Could not reach TMDB');
    this.name = 'NetworkError';
  }
}

export async function tmdbGet<T>(path: string, signal: AbortSignal): Promise<T> {
  const url = new URL(`${BASE_URL}${path}`);
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (isAccessToken) headers.Authorization = `Bearer ${TOKEN}`;
  else url.searchParams.set('api_key', TOKEN);

  const response = await fetch(url.toString(), { signal, headers }).catch(
    (error: unknown) => {
      throw signal.aborted ? error : new NetworkError();
    },
  );
  if (!response.ok) throw new ApiError(response.status);
  return (await response.json()) as T;
}
