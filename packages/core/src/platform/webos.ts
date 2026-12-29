import type { Action, Platform } from './types';

interface WebOSSystem {
  platformBack?: () => void;
}

declare global {
  interface Window {
    webOSSystem?: WebOSSystem;
    /** Name of the same object on older webOS versions. */
    PalmSystem?: WebOSSystem;
  }
}

// LG remotes are identified by keyCode; `key` is unreliable on older models.
const KEY_CODES: Record<number, Action> = {
  461: 'back',
  415: 'play',
  19: 'pause',
  413: 'stop',
  412: 'rewind',
  417: 'fastForward',
};

export const webosPlatform: Platform = {
  name: 'webos',
  mapKey: (event) => KEY_CODES[event.keyCode] ?? null,
  exit: () => {
    const system = window.webOSSystem ?? window.PalmSystem;
    if (system?.platformBack) system.platformBack();
    else window.close();
  },
};
