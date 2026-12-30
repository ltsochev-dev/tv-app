import type { CreatePlayer } from "./types";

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

  return {
    load: async (url) => {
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
  };
};
