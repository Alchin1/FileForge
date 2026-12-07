import { describe, expect, it } from 'vitest';
import { clamp, compareSizes, formatBytes, formatPercent, pluralize } from './format';

describe('formatBytes', () => {
  it('formats zero and invalid input', () => {
    expect(formatBytes(0)).toBe('0 B');
    expect(formatBytes(-5)).toBe('0 B');
    expect(formatBytes(Number.NaN)).toBe('0 B');
  });

  it('uses the right unit', () => {
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(1024)).toBe('1 KB');
    expect(formatBytes(1536)).toBe('1.5 KB');
    expect(formatBytes(5 * 1024 * 1024)).toBe('5 MB');
    expect(formatBytes(1.25 * 1024 ** 3, 2)).toBe('1.25 GB');
  });
});

describe('compareSizes', () => {
  it('reports savings', () => {
    expect(compareSizes(1000, 250)).toEqual({ saved: 750, percent: -75, direction: 'smaller' });
  });

  it('reports growth', () => {
    const change = compareSizes(1000, 1100);
    expect(change.direction).toBe('larger');
    expect(change.percent).toBeCloseTo(10);
  });

  it('treats tiny differences as the same', () => {
    expect(compareSizes(100000, 100001).direction).toBe('same');
    expect(compareSizes(0, 0).direction).toBe('same');
  });
});

describe('formatPercent', () => {
  it('formats with sign and sensible precision', () => {
    expect(formatPercent(-42.4)).toBe('−42%');
    expect(formatPercent(3.14)).toBe('+3.1%');
    expect(formatPercent(0.01)).toBe('0%');
    expect(formatPercent(Number.POSITIVE_INFINITY)).toBe('0%');
  });
});

describe('helpers', () => {
  it('clamps values', () => {
    expect(clamp(5, 0, 3)).toBe(3);
    expect(clamp(-1, 0, 3)).toBe(0);
    expect(clamp(2, 0, 3)).toBe(2);
  });

  it('pluralizes', () => {
    expect(pluralize(1, 'file')).toBe('1 file');
    expect(pluralize(3, 'file')).toBe('3 files');
    expect(pluralize(2, 'file was', 'files were')).toBe('2 files were');
  });
});
