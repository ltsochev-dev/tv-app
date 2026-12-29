import type { ReactNode } from 'react';
import { useFocusable } from '@noriginmedia/norigin-spatial-navigation';

interface FocusableProps {
  className: string;
  label: string;
  focusKey?: string;
  /** For choices such as tabs: marks the active one. */
  selected?: boolean;
  onSelect: () => void;
  onFocus?: () => void;
  children: ReactNode;
}

/** The one clickable primitive: works with remote, keyboard, mouse and LG's Magic Remote. */
export function Focusable({
  className,
  label,
  focusKey,
  selected,
  onSelect,
  onFocus,
  children,
}: FocusableProps) {
  const { ref, focused, focusSelf } = useFocusable<object, HTMLDivElement>({
    focusKey,
    accessibilityLabel: label,
    onEnterPress: (_props, details) => {
      // Ignore key repeat, so holding OK doesn't also activate the next screen.
      if ((details.pressedKeys.enter ?? 0) <= 1) onSelect();
    },
    onFocus: (_layout, _props, details) => {
      onFocus?.();
      // The pointer is already on the element; scrolling would move it away.
      if (!details.pointer) {
        ref.current?.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
      }
    },
  });

  return (
    // Not a <button>: native Enter activation would fire onSelect twice.
    <div
      ref={ref}
      role="button"
      aria-label={label}
      aria-pressed={selected}
      className={focused ? `${className} is-focused` : className}
      onClick={() => {
        focusSelf({ pointer: true });
        onSelect();
      }}
      onMouseMove={(event) => {
        // Scrolling under a resting pointer also fires mousemove, but with no movement.
        const moved = event.movementX !== 0 || event.movementY !== 0;
        if (moved && !focused) focusSelf({ pointer: true });
      }}
    >
      {children}
    </div>
  );
}
