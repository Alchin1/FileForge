import { describe, expect, it } from 'vitest';
import { moveItem } from './array';

describe('moveItem', () => {
  it('moves items forward and backward', () => {
    expect(moveItem(['a', 'b', 'c', 'd'], 0, 2)).toEqual(['b', 'c', 'a', 'd']);
    expect(moveItem(['a', 'b', 'c', 'd'], 3, 1)).toEqual(['a', 'd', 'b', 'c']);
  });

  it('returns a copy for no-op or out-of-range moves', () => {
    const items = ['a', 'b'];
    const same = moveItem(items, 1, 1);
    expect(same).toEqual(items);
    expect(same).not.toBe(items);
    expect(moveItem(items, 0, 5)).toEqual(items);
    expect(moveItem(items, -1, 0)).toEqual(items);
  });
});
