import type { RefObject } from 'react';
import { useFocusable } from '@noriginmedia/norigin-spatial-navigation';

interface SeekBarProps {
  focusKey: string;
  /** The screen updates this element directly to avoid re-rendering during playback. */
  progressRef: RefObject<HTMLDivElement | null>;
  onStep: (direction: -1 | 1) => void;
  /** Position clicked with a pointer, from 0 to 1. */
  onSeekTo: (fraction: number) => void;
  onToggle: () => void;
}

/** Uses useFocusable directly because, unlike a button, it handles left and right itself. */
export function SeekBar({ focusKey, progressRef, onStep, onSeekTo, onToggle }: SeekBarProps) {
  const { ref, focused, focusSelf } = useFocusable<object, HTMLDivElement>({
    focusKey,
    accessibilityLabel: 'Seek',
    onEnterPress: (_props, details) => {
      if ((details.pressedKeys.enter ?? 0) <= 1) onToggle();
    },
    onArrowPress: (direction) => {
      if (direction !== 'left' && direction !== 'right') return true;
      onStep(direction === 'left' ? -1 : 1);
      return false;
    },
  });

  return (
    <div
      ref={ref}
      className={`seekbar${focused ? ' is-focused' : ''}`}
      onClick={(event) => {
        const { left, width } = event.currentTarget.getBoundingClientRect();
        focusSelf({ pointer: true });
        if (width > 0) onSeekTo(Math.min(Math.max((event.clientX - left) / width, 0), 1));
      }}
    >
      <div className="seekbar__track">
        <div ref={progressRef} className="seekbar__progress" />
      </div>
    </div>
  );
}
