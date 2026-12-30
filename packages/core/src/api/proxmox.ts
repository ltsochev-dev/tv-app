import { queryOptions } from "@tanstack/react-query";
import { decryptCipherResponse, generateNonce } from "./decrypt";

const BASE_URL = "https://promox.vidnest.fun" as const;

export type ServerConfig = {
  name: string;
  movieUrl: string;
  type: string;
};

export type Playable = {
  id: string;
  season?: string;
  episode?: string;
};

export type RawResponse = {
  d: string;
  n: string;
  v: string;
};

export const serverList = {
  catflix: {
    name: "Catflix",
    movieUrl: `/yflix/movie`,
    type: "catflix",
  },
  filxer: {
    name: "Filxer",
    movieUrl: `/rogflix/movie`,
    type: "filxer",
  },
  lamda: {
    name: "Lamda",
    movieUrl: `/ophim/movie`,
    type: "lamda",
  },
  beta: {
    name: "Beta",
    movieUrl: `/flixhq/movie`,
    type: "beta",
  },
  alfa: {
    name: "Alfa",
    movieUrl: `/primesrc/movie`,
    type: "alfa",
  },
  prime: {
    name: "Prime",
    movieUrl: `/primesrc/movie`,
    type: "prime",
  },
  gama: {
    name: "Gama",
    movieUrl: `/vidzee/movie`,
    type: "gama",
  },
  zeta: {
    name: "Zeta",
    movieUrl: `/nextgencloudfabric/movie`,
    type: "zeta",
  },
  ophim: {
    name: "Ophim",
    movieUrl: `/primesrc/movie`,
    type: "ophim",
  },
  sigma: {
    name: "Sigma",
    movieUrl: `/hollymoviehd`,
    type: "sigma",
  },
  hexa: {
    name: "Hexa",
    movieUrl: `/vidlink/movie`,
    type: "hexa",
  },
  delta: {
    name: "Delta",
    movieUrl: `/allmovies/movie`,
    type: "delta",
  },
} as const satisfies Record<string, ServerConfig>;

export type ServerName = keyof typeof serverList;

export const vidIndex = [
  "https://vidproxy.earn-2.workers.dev",
  "https://vidproxy.earn-3.workers.dev",
  "https://vidproxy.earn-4.workers.dev",
  "https://vidproxy.earn-5.workers.dev",
  "https://vidproxy.earn-6.workers.dev",
  "https://vidproxy.earn-9.workers.dev",
  "https://vidproxy.earn-10.workers.dev",
  "https://vidproxy.earn-11.workers.dev",
  "https://vidproxy.earn-14.workers.dev",
] as const;
export const vidList = [
  "https://vidrift-cf.earn-2.workers.dev",
  "https://vidrift-cf.earn-3.workers.dev",
  "https://vidrift-cf.earn-4.workers.dev",
  "https://vidrift-cf.earn-5.workers.dev",
  "https://vidrift-cf.earn-6.workers.dev",
  "https://vidrift-cf.earn-9.workers.dev",
  "https://vidrift-cf.earn-10.workers.dev",
  "https://vidrift-cf.earn-11.workers.dev",
  "https://vidrift-cf.earn-14.workers.dev",
] as const;

export const playbackQuery = (item: Playable, serverName: ServerName) => {
  const config = serverList[serverName];
  if (!config) throw new Error(`Invalid server '${serverName}'`);

  const mediaType = item.season && item.episode ? "tv" : "movie";

  return queryOptions({
    queryKey: ["playback", mediaType, serverName, item.id],
    queryFn: async ({ signal }) => {
      const response = await fetchPlayback(item, config, signal);
      return decryptCipherResponse(response);
    },
    staleTime: Infinity,
  });
};

async function fetchPlayback(
  item: Playable,
  server: ServerConfig,
  signal: AbortSignal,
): Promise<Response> {
  const nonce = generateNonce();
  const url = new URL(`${server.movieUrl}/${item.id}`, BASE_URL);

  url.searchParams.set("_n", nonce);

  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error(`Playback request failed: ${response.status}`);
  }

  return response;
}
