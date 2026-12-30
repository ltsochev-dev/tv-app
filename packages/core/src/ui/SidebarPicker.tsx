import { useEffect, useRef } from 'react';
import {
  FocusContext,
  setFocus,
  useFocusable,
} from '@noriginmedia/norigin-spatial-navigation';
import { Focusable } from './Focusable';

export interface SidebarOption<K extends string | null> {
  key: K;
  label: string;
}

/** Props shared by every picker built on SidebarPicker. */
export interface SidebarControlProps {
  /** Owned by the screen, so that Back can close the sidebar instead of leaving. */
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onFocus?: () => void;
}

interface SidebarPickerProps<K extends string | null> extends SidebarControlProps {
  focusKey: string;
  title: string;
  buttonLabel: string;
  options: SidebarOption<K>[];
  value: K | undefined;
  onChange: (key: K) => void;
}

/** A button that opens a list of choices in a sidebar over the whole screen. */
export function SidebarPicker<K extends string | null>({
  focusKey,
  title,
  buttonLabel,
  options,
  value,
  onChange,
  open,
  onOpenChange,
  onFocus,
}: SidebarPickerProps<K>) {
  // The focused option disappears with the sidebar, so hand focus back to the button.
  const wasOpen = useRef(false);
  useEffect(() => {
    if (wasOpen.current && !open) void setFocus(focusKey);
    wasOpen.current = open;
  }, [open, focusKey]);

  return (
    <div className="picker">
      <Focusable
        className="button picker__button"
        label={buttonLabel}
        focusKey={focusKey}
        onFocus={onFocus}
        onSelect={() => {
          if (options.length > 0) onOpenChange(true);
        }}
      >
        {buttonLabel}
      </Focusable>
      {open && options.length > 0 && (
        <>
          <div className="sidebar__backdrop" onClick={() => onOpenChange(false)} />
          <Sidebar
            focusKey={`${focusKey}:sidebar`}
            title={title}
            options={options}
            value={value}
            onFocus={onFocus}
            onSelect={(key) => {
              onOpenChange(false);
              if (key !== value) onChange(key);
            }}
          />
        </>
      )}
    </div>
  );
}

interface SidebarProps<K extends string | null> {
  focusKey: string;
  title: string;
  options: SidebarOption<K>[];
  value: K | undefined;
  onSelect: (key: K) => void;
  onFocus?: () => void;
}

/** Separate component, so its ref exists on first mount as useFocusable requires. */
function Sidebar<K extends string | null>({
  focusKey: sidebarKey,
  title,
  options,
  value,
  onSelect,
  onFocus,
}: SidebarProps<K>) {
  const { ref, focusKey } = useFocusable<object, HTMLDivElement>({
    focusKey: sidebarKey,
    isFocusBoundary: true,
  });

  // Start on the current choice, but don't move focus if it changes while open.
  const initialIndex = useRef(Math.max(0, options.findIndex(({ key }) => key === value)));
  useEffect(() => {
    void setFocus(`${sidebarKey}:${initialIndex.current}`);
  }, [sidebarKey]);

  return (
    <FocusContext value={focusKey}>
      <div ref={ref} className="sidebar">
        <h2 className="sidebar__title">{title}</h2>
        <div className="sidebar__options">
          {options.map(({ key, label }, index) => (
            <Focusable
              key={key ?? ''}
              className={`sidebar__option${key === value ? ' is-selected' : ''}`}
              label={label}
              focusKey={`${sidebarKey}:${index}`}
              selected={key === value}
              onFocus={onFocus}
              onSelect={() => onSelect(key)}
            >
              {label}
            </Focusable>
          ))}
        </div>
      </div>
    </FocusContext>
  );
}
