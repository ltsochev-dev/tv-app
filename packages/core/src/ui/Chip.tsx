import { Focusable } from './Focusable';

interface ChipProps {
  label: string;
  selected: boolean;
  focusKey?: string;
  onSelect: () => void;
}

/** One choice out of several, such as a section, season or filter. */
export function Chip({ label, selected, focusKey, onSelect }: ChipProps) {
  return (
    <Focusable
      className={selected ? 'chip is-selected' : 'chip'}
      label={label}
      focusKey={focusKey}
      selected={selected}
      onSelect={onSelect}
    >
      {label}
    </Focusable>
  );
}
