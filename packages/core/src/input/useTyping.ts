import { useEffect, useEffectEvent } from 'react';

interface TypingHandlers {
  onCharacter: (character: string) => void;
  /** Return false when there is nothing to delete, so Backspace can act as Back. */
  onDelete: () => boolean;
}

/** Text from a physical keyboard or a remote's number keys. */
export function useTyping({ onCharacter, onDelete }: TypingHandlers): void {
  const handle = useEffectEvent((event: KeyboardEvent): boolean => {
    if (event.ctrlKey || event.metaKey || event.altKey) return false;
    if (event.key === 'Backspace') return onDelete();
    if (event.key.length !== 1) return false;
    onCharacter(event.key);
    return true;
  });

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!handle(event)) return;
      event.preventDefault();
      event.stopPropagation();
    };
    // Capture phase: runs before useAction, which maps Backspace and Space to actions.
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, []);
}
