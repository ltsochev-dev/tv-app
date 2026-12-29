import { FocusContext, useFocusable } from '@noriginmedia/norigin-spatial-navigation';
import { Focusable } from './Focusable';

const CHARACTERS = [...'abcdefghijklmnopqrstuvwxyz1234567890'];

interface OnScreenKeyboardProps {
  focusKey: string;
  onCharacter: (character: string) => void;
  onDelete: () => void;
  onClear: () => void;
}

export function OnScreenKeyboard({
  focusKey,
  onCharacter,
  onDelete,
  onClear,
}: OnScreenKeyboardProps) {
  const { ref, focusKey: key } = useFocusable<object, HTMLDivElement>({ focusKey });

  return (
    <FocusContext value={key}>
      <div ref={ref} className="keyboard">
        {CHARACTERS.map((character) => (
          <Focusable
            key={character}
            className="key"
            label={character}
            onSelect={() => onCharacter(character)}
          >
            {character}
          </Focusable>
        ))}
        <Focusable className="key key--wide" label="Space" onSelect={() => onCharacter(' ')}>
          Space
        </Focusable>
        <Focusable className="key key--wide" label="Delete" onSelect={onDelete}>
          Delete
        </Focusable>
        <Focusable className="key key--wide" label="Clear" onSelect={onClear}>
          Clear
        </Focusable>
      </div>
    </FocusContext>
  );
}
