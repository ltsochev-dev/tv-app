import type { ReactNode } from 'react';
import { FocusContext, useFocusable } from '@noriginmedia/norigin-spatial-navigation';

interface RowProps {
  title: string;
  focusKey: string;
  className?: string;
  children: ReactNode;
}

/** Horizontal list. Remembers which child was focused when you leave and come back. */
export function Row({ title, focusKey, className = '', children }: RowProps) {
  const { ref, focusKey: key } = useFocusable<object, HTMLElement>({
    focusKey,
    saveLastFocusedChild: true,
  });

  return (
    <FocusContext value={key}>
      <section ref={ref} className={`row ${className}`}>
        <h2 className="row__title">{title}</h2>
        <div className="row__items">{children}</div>
      </section>
    </FocusContext>
  );
}
