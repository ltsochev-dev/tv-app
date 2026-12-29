/** What the user meant, regardless of which remote or keyboard sent it. */
export type Action =
  | 'back'
  | 'playPause'
  | 'play'
  | 'pause'
  | 'stop'
  | 'rewind'
  | 'fastForward';

export type KeyInput = Pick<KeyboardEvent, 'key' | 'keyCode'>;

export interface Platform {
  readonly name: 'desktop' | 'webos';
  /** Arrows and Enter are handled by spatial navigation, so they are not mapped here. */
  mapKey(event: KeyInput): Action | null;
  /** Called when the user presses Back on the home screen. */
  exit(): void;
}
