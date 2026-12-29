/** Screens use only this, so a platform-specific player (e.g. Tizen AVPlay) can replace Shaka. */
export interface Player {
  load(url: string): Promise<void>;
  play(): Promise<void>;
  pause(): void;
  isPaused(): boolean;
  seekBy(seconds: number): void;
  destroy(): Promise<void>;
}

export type CreatePlayer = (
  video: HTMLVideoElement,
  onError: (error: unknown) => void,
) => Promise<Player>;
