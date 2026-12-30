import type { PlaybackSubtitle } from "../api/proxmox";
import type { CreatePlayer } from "./types";
import type shakaTypes from "shaka-player";

export const createShakaPlayer: CreatePlayer = async (video, onError) => {
  // Loaded on demand: Shaka is large and the home screen doesn't need it.
  const { default: shaka } = await import("shaka-player");
  shaka.polyfill.installAll();
  if (!shaka.Player.isBrowserSupported()) {
    throw new Error("Video playback is not supported on this device");
  }

  const player = new shaka.Player();
  player.addEventListener("error", onError);
  await player.attach(video);

  const tracks = new Map<string, shakaTypes.extern.TextTrack>();
  let wantedUrl: string | null = null;

  return {
    load: async (url) => {
      tracks.clear();
      await player.load(url);
    },
    play: () => video.play(),
    pause: () => video.pause(),
    isPaused: () => video.paused,
    seekBy: (seconds) => {
      const end = Number.isFinite(video.duration) ? video.duration : Infinity;
      video.currentTime = Math.min(
        Math.max(video.currentTime + seconds, 0),
        end,
      );
    },
    destroy: async () => {
      await player.destroy();
    },
    getNetworkingEngine: () => player.getNetworkingEngine(),
    requestType: {
      SEGMENT: shaka.net.NetworkingEngine.RequestType.SEGMENT,
    },
    setSubtitle: async (subtitle?: PlaybackSubtitle) => {
      wantedUrl = subtitle?.url ?? null;
      if (!subtitle) {
        player.selectTextTrack(null);
        return;
      }

      let track = tracks.get(subtitle.url);
      if (!track) {
        track = await player.addTextTrackAsync(
          subtitle.url,
          subtitle.lang,
          "subtitles",
          "text/vtt",
          undefined,
          subtitle.lang,
        );
        tracks.set(subtitle.url, track);
      }

      if (wantedUrl === subtitle.url) player.selectTextTrack(track);
    },
  };
};
