import { degrees, PDFDocument } from 'pdf-lib';

export const PDF_ACCEPT = '.pdf,application/pdf';

export function isPdfFile(file: Pick<File, 'type' | 'name'>): boolean {
  return file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
}

type PdfSource = ArrayBuffer | Uint8Array;

/** Loads a PDF and converts pdf-lib errors into friendly messages. */
export async function loadPdf(bytes: PdfSource): Promise<PDFDocument> {
  try {
    return await PDFDocument.load(bytes, { updateMetadata: false });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (/encrypt/i.test(message)) {
      throw new Error('This PDF is password-protected. Remove the password and try again.', { cause: error });
    }
    throw new Error('This file could not be read as a PDF. It may be damaged.', { cause: error });
  }
}

export async function getPdfPageCount(bytes: PdfSource): Promise<number> {
  const doc = await loadPdf(bytes);
  return doc.getPageCount();
}

export interface PdfPageInfo {
  index: number;
  width: number;
  height: number;
  rotation: number;
}

export async function getPdfPageInfo(bytes: PdfSource): Promise<PdfPageInfo[]> {
  const doc = await loadPdf(bytes);
  return doc.getPages().map((page, index) => {
    const { width, height } = page.getSize();
    return { index, width, height, rotation: page.getRotation().angle };
  });
}

function stampMetadata(doc: PDFDocument, title?: string) {
  doc.setProducer('FileForge');
  doc.setCreator('FileForge (https://github.com/Alchin1/FileForge)');
  if (title) doc.setTitle(title);
  doc.setModificationDate(new Date());
}

/** Merges several PDFs, in order, into a single document. */
export async function mergePdfs(sources: readonly PdfSource[]): Promise<Uint8Array> {
  if (sources.length === 0) throw new Error('Add at least one PDF to merge.');
  const merged = await PDFDocument.create();
  for (const bytes of sources) {
    const doc = await loadPdf(bytes);
    const pages = await merged.copyPages(doc, doc.getPageIndices());
    pages.forEach((page) => merged.addPage(page));
  }
  stampMetadata(merged);
  return merged.save();
}

/**
 * Parses a page selection such as `1-3, 5, 8-` into groups of 0-based page
 * indices. Each comma-separated part becomes one group.
 */
export function parsePageRanges(input: string, pageCount: number): number[][] {
  const parts = input
    .split(/[,;]/)
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts.length === 0) throw new Error('Enter at least one page or range, e.g. 1-3, 5.');

  return parts.map((part) => {
    const match = /^(\d*)\s*(?:(-|–)\s*(\d*))?$/.exec(part);
    if (!match || (match[1] === '' && !match[2])) throw new Error(`“${part}” is not a valid page or range.`);
    const start = match[1] === '' ? 1 : Number(match[1]);
    const end = match[2] ? (match[3] === '' ? pageCount : Number(match[3])) : start;
    if (start < 1 || end < 1 || start > pageCount || end > pageCount) {
      throw new Error(`“${part}” is outside this document (1–${pageCount}).`);
    }
    const step = start <= end ? 1 : -1;
    const group: number[] = [];
    for (let page = start; step > 0 ? page <= end : page >= end; page += step) group.push(page - 1);
    return group;
  });
}

/** Groups pages into chunks of `size` pages: 10 pages, size 3 → [0-2],[3-5],[6-8],[9]. */
export function chunkPages(pageCount: number, size: number): number[][] {
  const chunk = Math.max(1, Math.floor(size));
  const groups: number[][] = [];
  for (let start = 0; start < pageCount; start += chunk) {
    groups.push(Array.from({ length: Math.min(chunk, pageCount - start) }, (_, i) => start + i));
  }
  return groups;
}

/** Creates a new PDF for each group of 0-based page indices. */
export async function splitPdf(bytes: PdfSource, groups: readonly (readonly number[])[]): Promise<Uint8Array[]> {
  const source = await loadPdf(bytes);
  const outputs: Uint8Array[] = [];
  for (const group of groups) {
    const doc = await PDFDocument.create();
    const pages = await doc.copyPages(source, [...group]);
    pages.forEach((page) => doc.addPage(page));
    stampMetadata(doc);
    outputs.push(await doc.save());
  }
  return outputs;
}

export interface PageEdit {
  /** 0-based index of the page in the original document. */
  index: number;
  /** Extra clockwise rotation in degrees (multiple of 90). */
  rotate?: number;
}

/** Builds a new PDF with pages in the given order, applying rotations. Pages left out are removed. */
export async function reorderPdf(bytes: PdfSource, pages: readonly PageEdit[]): Promise<Uint8Array> {
  if (pages.length === 0) throw new Error('The document must keep at least one page.');
  const source = await loadPdf(bytes);
  const doc = await PDFDocument.create();
  const copied = await doc.copyPages(
    source,
    pages.map((p) => p.index),
  );
  copied.forEach((page, i) => {
    const extra = pages[i].rotate ?? 0;
    if (extra % 360 !== 0) {
      const current = page.getRotation().angle;
      page.setRotation(degrees((((current + extra) % 360) + 360) % 360));
    }
    doc.addPage(page);
  });
  stampMetadata(doc);
  return doc.save();
}

export type PageSize = 'fit' | 'a4' | 'letter';
export type PageOrientation = 'auto' | 'portrait' | 'landscape';

export const PAGE_SIZES: Record<Exclude<PageSize, 'fit'>, [number, number]> = {
  a4: [595.28, 841.89],
  letter: [612, 792],
};

export interface Placement {
  pageWidth: number;
  pageHeight: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Computes the page size and the centered, aspect-preserving position of an image on it. */
export function computeImagePlacement(
  imageWidth: number,
  imageHeight: number,
  pageSize: PageSize,
  orientation: PageOrientation,
  margin: number,
): Placement {
  if (pageSize === 'fit') {
    return {
      pageWidth: imageWidth + margin * 2,
      pageHeight: imageHeight + margin * 2,
      x: margin,
      y: margin,
      width: imageWidth,
      height: imageHeight,
    };
  }

  let [pageWidth, pageHeight] = PAGE_SIZES[pageSize];
  const landscape = orientation === 'landscape' || (orientation === 'auto' && imageWidth > imageHeight);
  if (landscape) [pageWidth, pageHeight] = [pageHeight, pageWidth];

  const availableWidth = Math.max(1, pageWidth - margin * 2);
  const availableHeight = Math.max(1, pageHeight - margin * 2);
  const scale = Math.min(availableWidth / imageWidth, availableHeight / imageHeight, 1);
  const width = imageWidth * scale;
  const height = imageHeight * scale;
  return {
    pageWidth,
    pageHeight,
    x: (pageWidth - width) / 2,
    y: (pageHeight - height) / 2,
    width,
    height,
  };
}

export interface PdfImageInput {
  bytes: Uint8Array | ArrayBuffer;
  type: 'jpeg' | 'png';
}

export interface ImagesToPdfOptions {
  pageSize: PageSize;
  orientation: PageOrientation;
  margin: number;
  title?: string;
}

/** Creates a PDF with one image per page. Images must already be JPEG or PNG. */
export async function imagesToPdf(images: readonly PdfImageInput[], options: ImagesToPdfOptions): Promise<Uint8Array> {
  if (images.length === 0) throw new Error('Add at least one image.');
  const doc = await PDFDocument.create();
  for (const image of images) {
    const embedded = image.type === 'jpeg' ? await doc.embedJpg(image.bytes) : await doc.embedPng(image.bytes);
    // Images are measured in CSS pixels; PDF uses points (1/72 in). Treat 1px as 0.75pt (96 DPI).
    const widthPt = embedded.width * 0.75;
    const heightPt = embedded.height * 0.75;
    const p = computeImagePlacement(widthPt, heightPt, options.pageSize, options.orientation, options.margin);
    const page = doc.addPage([p.pageWidth, p.pageHeight]);
    page.drawImage(embedded, { x: p.x, y: p.y, width: p.width, height: p.height });
  }
  stampMetadata(doc, options.title);
  return doc.save();
}

/** Builds a short, file-name friendly label for a group of 0-based page indices. */
export function groupLabel(group: readonly number[]): string {
  if (group.length === 0) return 'empty';
  if (group.length === 1) return `page-${group[0] + 1}`;
  const contiguous = group.every((page, i) => i === 0 || page === group[i - 1] + 1);
  if (contiguous) return `pages-${group[0] + 1}-${group[group.length - 1] + 1}`;
  const label = group.slice(0, 6).map((p) => p + 1).join('_');
  return `pages-${label}${group.length > 6 ? '_etc' : ''}`;
}
