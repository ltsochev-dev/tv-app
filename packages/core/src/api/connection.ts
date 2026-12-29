import { useSyncExternalStore } from 'react';

// Assume we are online until something proves otherwise. `navigator.onLine` is not
// used, because a wrong value at startup would lock the user out of a working app.
let connected = true;
const listeners = new Set<() => void>();

function setConnected(value: boolean): void {
  if (connected === value) return;
  connected = value;
  listeners.forEach((listener) => listener());
}

const onOnline = () => setConnected(true);
const onOffline = () => setConnected(false);

/** Called when a request couldn't reach the server, which may happen with no `offline` event. */
export function reportConnectionLost(): void {
  setConnected(false);
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  window.addEventListener('online', onOnline);
  window.addEventListener('offline', onOffline);
  return () => {
    listeners.delete(listener);
    if (listeners.size > 0) return;
    window.removeEventListener('online', onOnline);
    window.removeEventListener('offline', onOffline);
  };
}

export function useIsConnected(): boolean {
  return useSyncExternalStore(subscribe, () => connected);
}
