import type shaka from "shaka-player";
import type { PlaybackSubtitle } from "../api/proxmox";

/** Screens use only this, so a platform-specific player (e.g. Tizen AVPlay) can replace Shaka. */
export interface Player {
  load(url: string): Promise<void>;
  play(): Promise<void>;
  pause(): void;
  isPaused(): boolean;
  seekBy(seconds: number): void;
  destroy(): Promise<void>;
  getNetworkingEngine(): shaka.net.NetworkingEngine | null;
  requestType: {
    SEGMENT: shaka.net.NetworkingEngine.RequestType.SEGMENT;
  };
  setSubtitle(subtitle?: PlaybackSubtitle): Promise<void>;
}

export type CreatePlayer = (
  video: HTMLVideoElement,
  onError: (error: unknown) => void,
) => Promise<Player>;
