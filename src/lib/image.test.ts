import { describe, expect, it } from 'vitest';
import { computeResize, detectImageFormat, isSupportedImage, limitLongestSide } from './image';

const src = { width: 4000, height: 3000 };

describe('detectImageFormat', () => {
  it('detects formats by MIME type', () => {
    expect(detectImageFormat({ type: 'image/jpeg', name: 'x' })).toBe('jpeg');
    expect(detectImageFormat({ type: 'image/png', name: 'x' })).toBe('png');
    expect(detectImageFormat({ type: 'image/webp', name: 'x' })).toBe('webp');
  });

  it('falls back to the file extension', () => {
    expect(detectImageFormat({ type: '', name: 'photo.JPEG' })).toBe('jpeg');
    expect(detectImageFormat({ type: '', name: 'icon.webp' })).toBe('webp');
  });

  it('rejects unsupported files', () => {
    expect(detectImageFormat({ type: 'image/gif', name: 'a.gif' })).toBeNull();
    expect(isSupportedImage({ type: 'application/pdf', name: 'a.pdf' })).toBe(false);
  });
});

describe('computeResize', () => {
  it('scales by percent', () => {
    expect(computeResize(src, { mode: 'percent', percent: 25 })).toEqual({ width: 1000, height: 750 });
  });

  it('prevents upscaling unless allowed', () => {
    expect(computeResize(src, { mode: 'percent', percent: 200 })).toEqual(src);
    expect(computeResize(src, { mode: 'percent', percent: 200, allowUpscale: true })).toEqual({ width: 8000, height: 6000 });
  });

  it('keeps the aspect ratio from a single dimension', () => {
    expect(computeResize(src, { mode: 'pixels', width: 800, keepAspect: true })).toEqual({ width: 800, height: 600 });
    expect(computeResize(src, { mode: 'pixels', height: 300, keepAspect: true })).toEqual({ width: 400, height: 300 });
  });

  it('fits inside a box when both dimensions are given', () => {
    expect(computeResize(src, { mode: 'pixels', width: 1000, height: 1000, keepAspect: true })).toEqual({ width: 1000, height: 750 });
  });

  it('stretches when the aspect ratio is unlocked', () => {
    expect(computeResize(src, { mode: 'pixels', width: 500, height: 500, keepAspect: false })).toEqual({ width: 500, height: 500 });
    expect(computeResize(src, { mode: 'pixels', width: 500, keepAspect: false })).toEqual({ width: 500, height: 3000 });
  });

  it('never returns zero-sized output', () => {
    expect(computeResize({ width: 3, height: 3 }, { mode: 'percent', percent: 1 })).toEqual({ width: 1, height: 1 });
  });
});

describe('limitLongestSide', () => {
  it('downscales only when needed', () => {
    expect(limitLongestSide(src, 2000)).toEqual({ width: 2000, height: 1500 });
    expect(limitLongestSide({ width: 1000, height: 3000 }, 1500)).toEqual({ width: 500, height: 1500 });
    expect(limitLongestSide(src, 8000)).toEqual(src);
    expect(limitLongestSide(src, 0)).toEqual(src);
    expect(limitLongestSide(src, null)).toEqual(src);
  });
});
