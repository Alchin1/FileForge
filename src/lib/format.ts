const UNITS = ['B', 'KB', 'MB', 'GB', 'TB'] as const;

/** Formats a byte count as a human readable string, e.g. `1.4 MB`. */
export function formatBytes(bytes: number, decimals = 1): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), UNITS.length - 1);
  const value = bytes / 1024 ** exponent;
  const fixed = exponent === 0 ? value.toFixed(0) : value.toFixed(decimals);
  return `${Number(fixed).toString()} ${UNITS[exponent]}`;
}

export interface SizeChange {
  /** Bytes saved (positive) or added (negative). */
  saved: number;
  /** Percentage change relative to the original size. Negative means smaller. */
  percent: number;
  direction: 'smaller' | 'larger' | 'same';
}

/** Compares an original and a processed size. */
export function compareSizes(before: number, after: number): SizeChange {
  const saved = before - after;
  const percent = before > 0 ? ((after - before) / before) * 100 : 0;
  const direction = Math.abs(percent) < 0.05 ? 'same' : percent < 0 ? 'smaller' : 'larger';
  return { saved, percent, direction };
}

/** Formats a percent change with sign, e.g. `-42%` or `+3.1%`. */
export function formatPercent(percent: number): string {
  if (!Number.isFinite(percent)) return '0%';
  const abs = Math.abs(percent);
  const rounded = abs >= 10 ? abs.toFixed(0) : abs.toFixed(1);
  if (Number(rounded) === 0) return '0%';
  return `${percent < 0 ? '−' : '+'}${Number(rounded).toString()}%`;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`;
}
