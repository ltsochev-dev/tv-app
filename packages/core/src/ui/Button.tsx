import { Focusable } from './Focusable';

interface ButtonProps {
  label: string;
  focusKey?: string;
  onSelect: () => void;
}

export function Button({ label, focusKey, onSelect }: ButtonProps) {
  return (
    <Focusable className="button" label={label} focusKey={focusKey} onSelect={onSelect}>
      {label}
    </Focusable>
  );
}
