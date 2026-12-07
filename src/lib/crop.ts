import { clamp } from './format';

/** A rectangle in fractional (0–1) coordinates relative to the image. */
export interface FracRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** A rectangle in integer pixel coordinates. */
export interface PixelRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type CropHandle = 'nw' | 'ne' | 'sw' | 'se';

export const MIN_CROP_FRACTION = 0.03;

export const FULL_CROP: FracRect = { x: 0, y: 0, w: 1, h: 1 };

/**
 * Converts a pixel aspect ratio (width / height) to the equivalent ratio in
 * fractional space for an image of the given size.
 */
export function fractionalAspect(aspect: number, imageWidth: number, imageHeight: number): number {
  return (aspect * imageHeight) / imageWidth;
}

/** Returns the largest centered crop with the given pixel aspect ratio. */
export function centeredAspectCrop(aspect: number | null, imageWidth: number, imageHeight: number): FracRect {
  if (!aspect) return { ...FULL_CROP };
  const fr = fractionalAspect(aspect, imageWidth, imageHeight);
  let w = 1;
  let h = w / fr;
  if (h > 1) {
    h = 1;
    w = h * fr;
  }
  return { x: (1 - w) / 2, y: (1 - h) / 2, w, h };
}

/** Moves a crop rectangle by a fractional delta, keeping it inside the image. */
export function moveCropRect(rect: FracRect, dx: number, dy: number): FracRect {
  return {
    ...rect,
    x: clamp(rect.x + dx, 0, 1 - rect.w),
    y: clamp(rect.y + dy, 0, 1 - rect.h),
  };
}

/**
 * Resizes a crop rectangle by dragging one of its corners. The opposite
 * corner stays anchored. When `fracAspect` is given the ratio w/h is kept.
 */
export function resizeCropRect(
  rect: FracRect,
  handle: CropHandle,
  dx: number,
  dy: number,
  fracAspect: number | null = null,
): FracRect {
  const signX = handle === 'ne' || handle === 'se' ? 1 : -1;
  const signY = handle === 'sw' || handle === 'se' ? 1 : -1;
  const anchorX = signX > 0 ? rect.x : rect.x + rect.w;
  const anchorY = signY > 0 ? rect.y : rect.y + rect.h;
  const cornerX = clamp((signX > 0 ? rect.x + rect.w : rect.x) + dx, 0, 1);
  const cornerY = clamp((signY > 0 ? rect.y + rect.h : rect.y) + dy, 0, 1);
  const maxW = signX > 0 ? 1 - anchorX : anchorX;
  const maxH = signY > 0 ? 1 - anchorY : anchorY;

  let w = clamp((cornerX - anchorX) * signX, MIN_CROP_FRACTION, maxW);
  let h = clamp((cornerY - anchorY) * signY, MIN_CROP_FRACTION, maxH);

  if (fracAspect) {
    if (w / h > fracAspect) w = h * fracAspect;
    else h = w / fracAspect;
    if (w > maxW) {
      w = maxW;
      h = w / fracAspect;
    }
    if (h > maxH) {
      h = maxH;
      w = h * fracAspect;
    }
  }

  return {
    x: signX > 0 ? anchorX : anchorX - w,
    y: signY > 0 ? anchorY : anchorY - h,
    w,
    h,
  };
}

/**
 * Resolves a fractional crop to pixels for a specific image. When an aspect
 * ratio is locked the crop is adjusted around its center so batches of images
 * with different sizes still get the requested ratio.
 */
export function resolveCrop(rect: FracRect, imageWidth: number, imageHeight: number, aspect: number | null): PixelRect {
  let w = rect.w * imageWidth;
  let h = rect.h * imageHeight;
  const cx = (rect.x + rect.w / 2) * imageWidth;
  const cy = (rect.y + rect.h / 2) * imageHeight;

  if (aspect) {
    if (w / h > aspect) w = h * aspect;
    else h = w / aspect;
  }

  w = clamp(Math.round(w), 1, imageWidth);
  h = clamp(Math.round(h), 1, imageHeight);
  const x = clamp(Math.round(cx - w / 2), 0, imageWidth - w);
  const y = clamp(Math.round(cy - h / 2), 0, imageHeight - h);
  return { x, y, width: w, height: h };
}
