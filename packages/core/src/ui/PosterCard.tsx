import { Focusable } from './Focusable';

interface PosterCardProps {
  title: string;
  image: string | null;
  focusKey: string;
  onSelect: () => void;
  onFocus?: () => void;
}

export function PosterCard({ title, image, focusKey, onSelect, onFocus }: PosterCardProps) {
  return (
    <Focusable
      className="poster"
      label={title}
      focusKey={focusKey}
      onSelect={onSelect}
      onFocus={onFocus}
    >
      {image ? (
        <img className="poster__image" src={image} alt="" loading="lazy" />
      ) : (
        <span className="poster__fallback">{title}</span>
      )}
    </Focusable>
  );
}
