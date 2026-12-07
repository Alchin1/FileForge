import { ArrowRight } from 'lucide-react';
import { compareSizes, formatBytes, formatPercent } from '../lib/format';

interface SizeComparisonProps {
  before: number;
  after: number;
  showBars?: boolean;
}

/** Shows original vs processed size with a percentage badge and proportional bars. */
export function SizeComparison({ before, after, showBars = true }: SizeComparisonProps) {
  const change = compareSizes(before, after);
  const max = Math.max(before, after, 1);
  const badge =
    change.direction === 'smaller'
      ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/15 dark:bg-emerald-500/10 dark:text-emerald-400'
      : change.direction === 'larger'
        ? 'bg-amber-50 text-amber-700 ring-amber-600/15 dark:bg-amber-500/10 dark:text-amber-400'
        : 'bg-zinc-100 text-zinc-600 ring-zinc-500/15 dark:bg-ink-800 dark:text-zinc-400';

  return (
    <div className="space-y-2" data-testid="size-comparison">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
        <span className="text-zinc-500 tabular-nums line-through decoration-zinc-300 dark:text-zinc-500 dark:decoration-zinc-600">
          {formatBytes(before)}
        </span>
        <ArrowRight className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
        <span className="font-semibold text-zinc-900 tabular-nums dark:text-zinc-100">{formatBytes(after)}</span>
        <span className={`ml-auto rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ring-1 ring-inset ${badge}`}>
          {formatPercent(change.percent)}
        </span>
      </div>
      {showBars && (
        <div className="space-y-1" aria-hidden="true">
          <div className="h-1.5 overflow-hidden rounded-full bg-zinc-100 dark:bg-ink-800">
            <div className="h-full rounded-full bg-zinc-300 dark:bg-zinc-600" style={{ width: `${(before / max) * 100}%` }} />
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-zinc-100 dark:bg-ink-800">
            <div
              className={`h-full rounded-full transition-[width] duration-500 ${
                change.direction === 'larger' ? 'bg-amber-500' : 'bg-emerald-500'
              }`}
              style={{ width: `${(after / max) * 100}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
