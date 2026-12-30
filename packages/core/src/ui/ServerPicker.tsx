import { useEffect, useRef } from 'react';
import {
  FocusContext,
  setFocus,
  useFocusable,
} from '@noriginmedia/norigin-spatial-navigation';
import { Focusable } from './Focusable';

const TRIGGER_KEY = 'server-picker';
const optionKey = (key: string) => `${TRIGGER_KEY}:${key}`;

interface ServerPickerProps {
  /** Key to display name, in display order. */
  servers: ReadonlyMap<string, string>;
  value: string | null | undefined;
  onChange: (key: string) => void;
  /** Owned by the screen, so that Back can close the menu instead of leaving. */
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onFocus?: () => void;
}

export function ServerPicker({
  servers,
  value,
  onChange,
  open,
  onOpenChange,
  onFocus,
}: ServerPickerProps) {
  const label = (value != null && servers.get(value)) || 'Select server';

  // The focused option disappears with the menu, so hand focus back to the trigger.
  const wasOpen = useRef(false);
  useEffect(() => {
    if (wasOpen.current && !open) void setFocus(TRIGGER_KEY);
    wasOpen.current = open;
  }, [open]);

  return (
    <div className="picker">
      {open && servers.size > 0 && (
        <ServerMenu
          servers={servers}
          value={value}
          onFocus={onFocus}
          onSelect={(key) => {
            onOpenChange(false);
            if (key !== value) onChange(key);
          }}
        />
      )}
      <Focusable
        className="button picker__trigger"
        label={label}
        focusKey={TRIGGER_KEY}
        onFocus={onFocus}
        onSelect={() => onOpenChange(!open)}
      >
        {label}
      </Focusable>
    </div>
  );
}

interface ServerMenuProps {
  servers: ReadonlyMap<string, string>;
  value: string | null | undefined;
  onSelect: (key: string) => void;
  onFocus?: () => void;
}

/** Separate component, so its ref exists on first mount as useFocusable requires. */
function ServerMenu({ servers, value, onSelect, onFocus }: ServerMenuProps) {
  const { ref, focusKey } = useFocusable<object, HTMLDivElement>({
    focusKey: `${TRIGGER_KEY}-menu`,
    isFocusBoundary: true,
  });

  const initialKey = value != null && servers.has(value) ? value : [...servers.keys()][0];
  const initialKeyRef = useRef(initialKey);
  useEffect(() => {
    if (initialKeyRef.current !== undefined) void setFocus(optionKey(initialKeyRef.current));
  }, []);

  return (
    <FocusContext value={focusKey}>
      <div ref={ref} className="picker__menu">
        {[...servers].map(([key, name]) => (
          <Focusable
            key={key}
            className={`picker__option${key === value ? ' is-selected' : ''}`}
            label={name}
            focusKey={optionKey(key)}
            selected={key === value}
            onFocus={onFocus}
            onSelect={() => onSelect(key)}
          >
            {name}
          </Focusable>
        ))}
      </div>
    </FocusContext>
  );
}
