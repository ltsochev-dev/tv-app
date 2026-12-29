import { Focusable } from './Focusable';

interface EpisodeCardProps {
  title: string;
  image: string | null;
  focusKey: string;
  onSelect: () => void;
}

export function EpisodeCard({ title, image, focusKey, onSelect }: EpisodeCardProps) {
  return (
    <Focusable className="episode" label={title} focusKey={focusKey} onSelect={onSelect}>
      <div className="episode__still">
        {image && <img className="episode__image" src={image} alt="" loading="lazy" />}
      </div>
      <div className="episode__title">{title}</div>
    </Focusable>
  );
}
