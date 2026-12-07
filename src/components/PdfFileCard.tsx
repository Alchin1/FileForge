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
      className={`flex items-center gap-3 rounded-lg border bg-surface px-3 py-3 ${
        error ? 'border-red-700/30 dark:border-red-400/30' : 'border-line'
      }`}
    >
      {leading}
      <div className="icon-tile h-11 w-9 rounded-md">
        <FileText className="h-5 w-5" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-ink" title={name}>
          {name}
        </p>
        <p className={`mt-0.5 text-xs tabular-nums ${error ? 'text-red-700 dark:text-red-400' : 'text-muted'}`}>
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
          className="rounded-lg p-2 text-faint transition-colors hover:bg-subtle hover:text-ink"
          aria-label={`Remove ${name}`}
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
