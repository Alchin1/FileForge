import { FileText, Loader2, X } from 'lucide-react';
import type { ReactNode } from 'react';
import { formatBytes, pluralize } from '../lib/format';

interface PdfFileCardProps {
  name: string;
  size: number;
  pageCount: number | null;
  error?: string | null;
  onRemove?: () => void;
  actions?: ReactNode;
  leading?: ReactNode;
}

/** A compact row describing a PDF: icon, name, size and page count. */
export function PdfFileCard({ name, size, pageCount, error, onRemove, actions, leading }: PdfFileCardProps) {
  return (
    <div
      className={`flex items-center gap-3 rounded-xl border bg-white px-3 py-3 dark:bg-ink-900 ${
        error ? 'border-red-200 dark:border-red-500/30' : 'border-zinc-200/80 dark:border-ink-700/70'
      }`}
    >
      {leading}
      <div className="flex h-11 w-9 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-600 ring-1 ring-rose-100 dark:bg-rose-500/10 dark:text-rose-400 dark:ring-rose-500/20">
        <FileText className="h-5 w-5" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100" title={name}>
          {name}
        </p>
        <p className={`mt-0.5 text-xs tabular-nums ${error ? 'text-red-600 dark:text-red-400' : 'text-zinc-500 dark:text-zinc-400'}`}>
          {error ? (
            error
          ) : (
            <>
              {formatBytes(size)} ·{' '}
              {pageCount === null ? (
                <span className="inline-flex items-center gap-1">
                  <Loader2 className="h-3 w-3 animate-spin" /> reading…
                </span>
              ) : (
                pluralize(pageCount, 'page')
              )}
            </>
          )}
        </p>
      </div>
      {actions}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="rounded-lg p-2 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-ink-800 dark:hover:text-zinc-200"
          aria-label={`Remove ${name}`}
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
