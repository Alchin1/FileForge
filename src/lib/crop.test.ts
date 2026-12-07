import { describe, expect, it } from 'vitest';
import { centeredAspectCrop, fractionalAspect, moveCropRect, resizeCropRect, resolveCrop, MIN_CROP_FRACTION } from './crop';

describe('centeredAspectCrop', () => {
  it('returns the full image for free-form', () => {
    expect(centeredAspectCrop(null, 400, 300)).toEqual({ x: 0, y: 0, w: 1, h: 1 });
  });

  it('creates the largest centered square on a landscape image', () => {
    const r = centeredAspectCrop(1, 400, 200);
    expect(r.w).toBeCloseTo(0.5);
    expect(r.h).toBeCloseTo(1);
    expect(r.x).toBeCloseTo(0.25);
    expect(r.y).toBeCloseTo(0);
  });

  it('creates a 16:9 crop on a portrait image', () => {
    const r = centeredAspectCrop(16 / 9, 900, 1600);
    expect(r.w).toBeCloseTo(1);
    expect((r.w * 900) / (r.h * 1600)).toBeCloseTo(16 / 9);
  });
});

describe('moveCropRect', () => {
  it('keeps the rectangle inside the image', () => {
    const r = moveCropRect({ x: 0.5, y: 0.5, w: 0.4, h: 0.4 }, 0.5, -1);
    expect(r).toEqual({ x: 0.6, y: 0, w: 0.4, h: 0.4 });
  });
});

describe('resizeCropRect', () => {
  const start = { x: 0.2, y: 0.2, w: 0.4, h: 0.4 };

  it('resizes from the south-east corner', () => {
    const r = resizeCropRect(start, 'se', 0.1, 0.2);
    expect(r.x).toBeCloseTo(0.2);
    expect(r.y).toBeCloseTo(0.2);
    expect(r.w).toBeCloseTo(0.5);
    expect(r.h).toBeCloseTo(0.6);
  });

  it('anchors the opposite corner when dragging north-west', () => {
    const r = resizeCropRect(start, 'nw', -0.1, -0.1);
    expect(r.x + r.w).toBeCloseTo(0.6);
    expect(r.y + r.h).toBeCloseTo(0.6);
    expect(r.w).toBeCloseTo(0.5);
  });

  it('never shrinks below the minimum or past the edges', () => {
    const tiny = resizeCropRect(start, 'se', -1, -1);
    expect(tiny.w).toBeCloseTo(MIN_CROP_FRACTION);
    expect(tiny.h).toBeCloseTo(MIN_CROP_FRACTION);
    const huge = resizeCropRect(start, 'se', 5, 5);
    expect(huge.x + huge.w).toBeLessThanOrEqual(1);
    expect(huge.y + huge.h).toBeLessThanOrEqual(1);
  });

  it('keeps a locked aspect ratio', () => {
    const fr = fractionalAspect(1, 400, 200); // square in a 2:1 image
    const r = resizeCropRect({ x: 0, y: 0, w: 0.25, h: 0.5 }, 'se', 0.3, 0.05, fr);
    expect(r.w / r.h).toBeCloseTo(fr);
    expect(r.x + r.w).toBeLessThanOrEqual(1);
    expect(r.y + r.h).toBeLessThanOrEqual(1);
  });
});

describe('resolveCrop', () => {
  it('converts fractions to pixels', () => {
    expect(resolveCrop({ x: 0.25, y: 0.5, w: 0.5, h: 0.5 }, 400, 200, null)).toEqual({ x: 100, y: 100, width: 200, height: 100 });
  });

  it('enforces the aspect ratio around the center for differently sized images', () => {
    const px = resolveCrop({ x: 0, y: 0, w: 1, h: 1 }, 1000, 500, 1);
    expect(px).toEqual({ x: 250, y: 0, width: 500, height: 500 });
  });

  it('always returns at least one pixel inside the image', () => {
    const px = resolveCrop({ x: 0.999, y: 0.999, w: 0.0001, h: 0.0001 }, 10, 10, null);
    expect(px.width).toBeGreaterThanOrEqual(1);
    expect(px.x + px.width).toBeLessThanOrEqual(10);
  });
});
