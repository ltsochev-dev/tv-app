import type { ReactNode } from 'react';

export function Message({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="message">
      <h1 className="message__title">{title}</h1>
      {children}
    </div>
  );
}
