import type { Playable } from './models';

// TMDB only provides metadata, not video. Everything plays this public Shaka test
// stream until there is a real video backend. `item.type` says whether to look up
// a movie or an episode.
const DEMO_STREAM = 'https://storage.googleapis.com/shaka-demo-assets/angel-one/dash.mpd';

export function streamUrl(_item: Playable): string {
  return DEMO_STREAM;
}
