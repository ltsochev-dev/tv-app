import type { ReactNode } from 'react';

interface DetailsHeaderProps {
  title: string;
  meta: (string | null)[];
  overview: string;
  backdrop: string | null;
  /** Buttons. */
  children: ReactNode;
}

export function DetailsHeader({ title, meta, overview, backdrop, children }: DetailsHeaderProps) {
  return (
    <>
      {backdrop && <img className="details__backdrop" src={backdrop} alt="" />}
      <div className="details__content">
        <h1 className="details__title">{title}</h1>
        <p className="details__meta">{meta.filter(Boolean).join(' · ')}</p>
        <p className="details__overview">{overview}</p>
        <div>{children}</div>
      </div>
    </>
  );
}
