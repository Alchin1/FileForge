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
      ? 'bg-accent-soft text-accent ring-accent/20'
      : change.direction === 'larger'
        ? 'bg-amber-50 text-amber-800 ring-amber-700/20 dark:bg-amber-950/30 dark:text-amber-300'
        : 'bg-subtle text-muted ring-line';

  return (
    <div className="space-y-2" data-testid="size-comparison">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
        <span className="text-muted tabular-nums line-through decoration-faint/60">
          {formatBytes(before)}
        </span>
        <ArrowRight className="h-3.5 w-3.5 text-faint" aria-hidden="true" />
        <span className="font-semibold text-ink tabular-nums">{formatBytes(after)}</span>
        <span className={`ml-auto rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ring-1 ring-inset ${badge}`}>
          {formatPercent(change.percent)}
        </span>
      </div>
      {showBars && (
        <div className="space-y-1" aria-hidden="true">
          <div className="h-1.5 overflow-hidden rounded-full bg-subtle">
            <div className="h-full rounded-full bg-faint/50" style={{ width: `${(before / max) * 100}%` }} />
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-subtle">
            <div
              className={`h-full rounded-full transition-[width] duration-500 ${
                change.direction === 'larger' ? 'bg-amber-600' : 'bg-accent'
              }`}
              style={{ width: `${(after / max) * 100}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
