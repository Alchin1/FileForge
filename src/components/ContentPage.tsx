import type { ReactNode } from 'react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

interface ContentPageProps {
  title: string;
  eyebrow?: string;
  intro?: ReactNode;
  children: ReactNode;
}

/** Layout for text pages such as About, Privacy and FAQ. */
export function ContentPage({ title, eyebrow, intro, children }: ContentPageProps) {
  useDocumentTitle(title);
  return (
    <article className="mx-auto max-w-3xl px-4 pt-14 pb-24 sm:px-6 sm:pt-20">
      {eyebrow && <p className="text-sm font-medium text-accent">{eyebrow}</p>}
      <h1 className="mt-2 font-display text-3xl font-semibold tracking-[-0.01em] text-ink sm:text-4xl">{title}</h1>
      {intro && <p className="mt-4 text-lg leading-8 text-muted">{intro}</p>}
      <div className="prose-page mt-8">{children}</div>
    </article>
  );
}
