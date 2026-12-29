import type { Action, Platform } from './types';

const KEYS: Record<string, Action> = {
  Escape: 'back',
  Backspace: 'back',
  ' ': 'playPause',
  MediaPlayPause: 'playPause',
  MediaStop: 'stop',
  MediaRewind: 'rewind',
  MediaFastForward: 'fastForward',
};

export const desktopPlatform: Platform = {
  name: 'desktop',
  mapKey: (event) => KEYS[event.key] ?? null,
  // A browser tab can't close itself. An Electron/Tauri shell would quit here.
  exit: () => {},
};
