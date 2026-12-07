import type { PixelRect } from './crop';
import { getExtension } from './filename';

export type ImageFormat = 'jpeg' | 'png' | 'webp';

export interface ImageFormatInfo {
  mime: string;
  extension: string;
  label: string;
  lossy: boolean;
}

export const IMAGE_FORMATS: Record<ImageFormat, ImageFormatInfo> = {
  jpeg: { mime: 'image/jpeg', extension: 'jpg', label: 'JPG', lossy: true },
  png: { mime: 'image/png', extension: 'png', label: 'PNG', lossy: false },
  webp: { mime: 'image/webp', extension: 'webp', label: 'WebP', lossy: true },
};

export const SUPPORTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const IMAGE_ACCEPT = '.jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp';

/** Maps a MIME type or file name to one of the supported formats. */
export function detectImageFormat(file: Pick<File, 'type' | 'name'>): ImageFormat | null {
  const type = file.type.toLowerCase();
  if (type === 'image/jpeg' || type === 'image/jpg') return 'jpeg';
  if (type === 'image/png') return 'png';
  if (type === 'image/webp') return 'webp';
  const ext = getExtension(file.name);
  if (ext === 'jpg' || ext === 'jpeg') return 'jpeg';
  if (ext === 'png') return 'png';
  if (ext === 'webp') return 'webp';
  return null;
}

export function isSupportedImage(file: Pick<File, 'type' | 'name'>): boolean {
  return detectImageFormat(file) !== null;
}

export interface Dimensions {
  width: number;
  height: number;
}

export type ResizeOptions =
  | { mode: 'percent'; percent: number; allowUpscale?: boolean }
  | { mode: 'pixels'; width?: number; height?: number; keepAspect: boolean; allowUpscale?: boolean };

/** Computes target dimensions for a resize operation. Pure and side-effect free. */
export function computeResize(source: Dimensions, options: ResizeOptions): Dimensions {
  const { width: W, height: H } = source;
  let width: number;
  let height: number;

  if (options.mode === 'percent') {
    const scale = Math.max(options.percent, 0) / 100;
    width = W * scale;
    height = H * scale;
  } else {
    const w = options.width && options.width > 0 ? options.width : undefined;
    const h = options.height && options.height > 0 ? options.height : undefined;
    if (options.keepAspect) {
      let scale = 1;
      if (w && h) scale = Math.min(w / W, h / H);
      else if (w) scale = w / W;
      else if (h) scale = h / H;
      width = W * scale;
      height = H * scale;
    } else {
      width = w ?? W;
      height = h ?? H;
    }
  }

  if (!options.allowUpscale && (width > W || height > H)) {
    const scale = Math.min(W / width, H / height);
    if (options.mode === 'pixels' && !options.keepAspect) {
      width = Math.min(width, W);
      height = Math.min(height, H);
    } else {
      width *= scale;
      height *= scale;
    }
  }

  return { width: Math.max(1, Math.round(width)), height: Math.max(1, Math.round(height)) };
}

/** Scales dimensions down so the longest side is at most `maxSide`. */
export function limitLongestSide(source: Dimensions, maxSide: number | null | undefined): Dimensions {
  if (!maxSide || maxSide <= 0) return { ...source };
  const longest = Math.max(source.width, source.height);
  if (longest <= maxSide) return { ...source };
  const scale = maxSide / longest;
  return {
    width: Math.max(1, Math.round(source.width * scale)),
    height: Math.max(1, Math.round(source.height * scale)),
  };
}

export interface LoadedImage {
  source: CanvasImageSource;
  width: number;
  height: number;
  close: () => void;
}

/** Decodes an image file in the browser, honouring EXIF orientation. */
export async function loadImage(file: Blob): Promise<LoadedImage> {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
      return { source: bitmap, width: bitmap.width, height: bitmap.height, close: () => bitmap.close() };
    } catch {
      // Fall back to an <img> element below (older Safari, unusual files).
    }
  }

  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    await img.decode();
    return { source: img, width: img.naturalWidth, height: img.naturalHeight, close: () => {} };
  } catch {
    throw new Error('This image could not be decoded. It may be corrupted or in an unsupported format.');
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Promise wrapper around canvas.toBlob that verifies the requested format was produced. */
export function canvasToBlob(canvas: HTMLCanvasElement, format: ImageFormat, quality?: number): Promise<Blob> {
  const { mime, label } = IMAGE_FORMATS[format];
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('The browser could not encode the image. Try a smaller size.'));
        } else if (blob.type !== mime) {
          reject(new Error(`Your browser does not support exporting ${label} images.`));
        } else {
          resolve(blob);
        }
      },
      mime,
      IMAGE_FORMATS[format].lossy ? quality : undefined,
    );
  });
}

export interface RenderOptions {
  format: ImageFormat;
  /** 0–1, ignored for PNG. */
  quality?: number;
  /** Region of the source image to draw, or a function computing it from the source size. */
  crop?: PixelRect | ((source: Dimensions) => PixelRect);
  /** Output size, or a function computing it from the (cropped) source size. Defaults to the crop size. */
  size?: Dimensions | ((source: Dimensions) => Dimensions);
  /** Fill colour used behind transparent pixels when exporting to JPG. */
  background?: string;
}

export interface RenderedImage {
  blob: Blob;
  width: number;
  height: number;
}

/** Draws an image onto a canvas with optional crop and resize, then encodes it. */
export async function renderImage(file: Blob, options: RenderOptions): Promise<RenderedImage> {
  const image = await loadImage(file);
  try {
    const sourceSize = { width: image.width, height: image.height };
    const crop =
      typeof options.crop === 'function'
        ? options.crop(sourceSize)
        : (options.crop ?? { x: 0, y: 0, width: image.width, height: image.height });
    const cropSize = { width: crop.width, height: crop.height };
    const target = typeof options.size === 'function' ? options.size(cropSize) : (options.size ?? cropSize);
    const width = Math.max(1, Math.round(target.width));
    const height = Math.max(1, Math.round(target.height));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas is not available in this browser.');

    if (options.format === 'jpeg') {
      ctx.fillStyle = options.background ?? '#ffffff';
      ctx.fillRect(0, 0, width, height);
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(image.source, crop.x, crop.y, crop.width, crop.height, 0, 0, width, height);

    const blob = await canvasToBlob(canvas, options.format, options.quality);
    canvas.width = 0;
    canvas.height = 0;
    return { blob, width, height };
  } finally {
    image.close();
  }
}

/** Reads only the dimensions of an image. */
export async function getImageDimensions(file: Blob): Promise<Dimensions> {
  const image = await loadImage(file);
  const { width, height } = image;
  image.close();
  return { width, height };
}
