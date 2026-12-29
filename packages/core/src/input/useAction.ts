import { useEffect, useEffectEvent } from 'react';
import { usePlatform } from '../platform/PlatformContext';
import type { Action } from '../platform/types';

function isTyping(target: EventTarget | null): boolean {
  return target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement;
}

/** Subscribe to semantic remote/keyboard actions. Never read key codes in screens. */
export function useAction(handler: (action: Action) => void): void {
  const platform = usePlatform();
  const onAction = useEffectEvent(handler);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (isTyping(event.target)) return;
      const action = platform.mapKey(event);
      if (!action) return;
      event.preventDefault();
      // Holding Back must not skip through several screens.
      if (event.repeat && action === 'back') return;
      onAction(action);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [platform]);
}
