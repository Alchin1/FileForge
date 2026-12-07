import { useState } from 'react';
import { Archive, Download, FileText, Loader2, RotateCcw } from 'lucide-react';
import { downloadBlob } from '../lib/download';
import { compareSizes, formatBytes, formatPercent, pluralize } from '../lib/format';
import { createZip } from '../lib/zip';
import type { ProcessedFile } from '../types';
import { ImageThumb } from './ImageThumb';
import { SizeComparison } from './SizeComparison';

interface ResultsPanelProps {
  results: readonly ProcessedFile[];
  zipName: string;
  kind: 'image' | 'pdf';
  /** Show the before/after size comparison on each card. */
  compareSizes?: boolean;
  onReset?: () => void;
}

export function ResultsPanel({ results, zipName, kind, compareSizes: showComparison = true, onReset }: ResultsPanelProps) {
  const [zipping, setZipping] = useState(false);
  const [zipError, setZipError] = useState<string | null>(null);

  if (results.length === 0) return null;

  const totalBefore = results.reduce((sum, r) => sum + r.originalSize, 0);
  const totalAfter = results.reduce((sum, r) => sum + r.blob.size, 0);
  const total = compareSizes(totalBefore, totalAfter);

  const downloadAll = async () => {
    setZipping(true);
    setZipError(null);
    try {
      const zip = await createZip(results.map((r) => ({ name: r.name, blob: r.blob })));
      downloadBlob(zip, zipName);
    } catch {
      setZipError('Could not create the ZIP archive. Try downloading files individually.');
    } finally {
      setZipping(false);
    }
  };

  return (
    <section aria-labelledby="results-heading" className="card overflow-hidden animate-fade-in">
      <div className="flex flex-wrap items-center gap-3 border-b border-zinc-200/80 px-5 py-4 dark:border-ink-700/70">
        <div className="mr-auto">
          <h2 id="results-heading" className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
            {pluralize(results.length, 'file')} ready
          </h2>
          {showComparison && (
            <p className="mt-0.5 text-sm text-zinc-500 tabular-nums dark:text-zinc-400">
              {formatBytes(totalBefore)} → {formatBytes(totalAfter)}
              {total.direction !== 'same' && (
                <span
                  className={
                    total.direction === 'smaller'
                      ? 'ml-1.5 font-medium text-emerald-600 dark:text-emerald-400'
                      : 'ml-1.5 font-medium text-amber-600 dark:text-amber-400'
                  }
                >
                  ({formatPercent(total.percent)})
                </span>
              )}
            </p>
          )}
        </div>
        {onReset && (
          <button type="button" className="btn-ghost" onClick={onReset}>
            <RotateCcw className="h-4 w-4" />
            Start over
          </button>
        )}
        {results.length > 1 && (
          <button type="button" className="btn-primary" onClick={downloadAll} disabled={zipping}>
            {zipping ? <Loader2 className="h-4 w-4 animate-spin" /> : <Archive className="h-4 w-4" />}
            Download all (ZIP)
          </button>
        )}
        {results.length === 1 && (
          <button type="button" className="btn-primary" onClick={() => downloadBlob(results[0].blob, results[0].name)}>
            <Download className="h-4 w-4" />
            Download
          </button>
        )}
      </div>

      {zipError && <p className="border-b border-red-200 bg-red-50 px-5 py-2 text-sm text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300">{zipError}</p>}

      <ul className="divide-y divide-zinc-100 dark:divide-ink-800">
        {results.map((result) => (
          <li key={result.id} className="flex items-center gap-4 px-5 py-4">
            {kind === 'image' ? (
              <ImageThumb blob={result.blob} alt={`Preview of ${result.name}`} className="h-16 w-16 shrink-0 rounded-xl ring-1 ring-zinc-200 dark:ring-ink-700" />
            ) : (
              <div className="flex h-16 w-14 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600 ring-1 ring-rose-100 dark:bg-rose-500/10 dark:text-rose-400 dark:ring-rose-500/20">
                <FileText className="h-6 w-6" />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100" title={result.name}>
                {result.name}
              </p>
              <p className="mt-0.5 text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
                {result.width && result.height ? `${result.width} × ${result.height}px · ` : ''}
                {formatBytes(result.blob.size)}
                {result.note ? ` · ${result.note}` : ''}
              </p>
              {showComparison && (
                <div className="mt-2 max-w-sm">
                  <SizeComparison before={result.originalSize} after={result.blob.size} />
                </div>
              )}
            </div>
            <button
              type="button"
              className="btn-secondary shrink-0 px-3"
              onClick={() => downloadBlob(result.blob, result.name)}
              aria-label={`Download ${result.name}`}
            >
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">Download</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
