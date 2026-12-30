import { Focusable } from './Focusable';

interface ButtonProps {
  label: string;
  focusKey?: string;
  onSelect: () => void;
  onFocus?: () => void;
}

export function Button({ label, focusKey, onSelect, onFocus }: ButtonProps) {
  return (
    <Focusable
      className="button"
      label={label}
      focusKey={focusKey}
      onSelect={onSelect}
      onFocus={onFocus}
    >
      {label}
    </Focusable>
  );
}
