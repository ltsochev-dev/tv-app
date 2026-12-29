import { FocusContext, useFocusable } from '@noriginmedia/norigin-spatial-navigation';
import { Chip } from './Chip';

export const TOP_NAV_KEY = 'nav';

interface TopNavProps {
  items: { label: string; path: string }[];
  current: string;
  onSelect: (path: string) => void;
}

/** Static on purpose: no overlay, animation or blur, so it costs slow TVs nothing. */
export function TopNav({ items, current, onSelect }: TopNavProps) {
  const { ref, focusKey } = useFocusable<object, HTMLElement>({
    focusKey: TOP_NAV_KEY,
    // Always enter on the section you are in.
    saveLastFocusedChild: false,
    preferredChildFocusKey: `nav:${current}`,
  });

  return (
    <FocusContext value={focusKey}>
      <nav ref={ref} className="nav">
        {items.map((item) => (
          <Chip
            key={item.path}
            label={item.label}
            focusKey={`nav:${item.path}`}
            selected={item.path === current}
            onSelect={() => onSelect(item.path)}
          />
        ))}
      </nav>
    </FocusContext>
  );
}
