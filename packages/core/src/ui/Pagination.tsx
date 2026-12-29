import { FocusContext, useFocusable } from '@noriginmedia/norigin-spatial-navigation';
import { Button } from './Button';

interface PaginationProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}

export function Pagination({ page, totalPages, onChange }: PaginationProps) {
  const { ref, focusKey } = useFocusable<object, HTMLElement>({
    focusKey: 'pagination',
    // Always enter on the most useful button rather than the last one used.
    saveLastFocusedChild: false,
    preferredChildFocusKey: page < totalPages ? 'page:next' : 'page:previous',
  });

  return (
    <FocusContext value={focusKey}>
      <nav ref={ref} className="pagination">
        {page > 1 && (
          <Button label="Previous" focusKey="page:previous" onSelect={() => onChange(page - 1)} />
        )}
        {page < totalPages && (
          <Button label="Next" focusKey="page:next" onSelect={() => onChange(page + 1)} />
        )}
        <span className="pagination__status">
          Page {page} of {totalPages}
        </span>
      </nav>
    </FocusContext>
  );
}
