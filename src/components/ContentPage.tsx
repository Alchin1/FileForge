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
      {eyebrow && <p className="text-sm font-semibold text-brand-600 dark:text-brand-400">{eyebrow}</p>}
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl dark:text-white">{title}</h1>
      {intro && <p className="mt-4 text-lg leading-8 text-zinc-600 dark:text-zinc-400">{intro}</p>}
      <div className="prose-page mt-8">{children}</div>
    </article>
  );
}
