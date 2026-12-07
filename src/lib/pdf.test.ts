// @vitest-environment node
import { PDFDocument } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import {
  chunkPages,
  computeImagePlacement,
  getPdfPageCount,
  getPdfPageInfo,
  groupLabel,
  imagesToPdf,
  isPdfFile,
  mergePdfs,
  parsePageRanges,
  reorderPdf,
  splitPdf,
} from './pdf';

/** Builds a PDF whose pages have distinct widths so order can be verified: page n is (100 + n) wide. */
async function makePdf(pages: number, offset = 0): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  for (let i = 0; i < pages; i += 1) doc.addPage([100 + offset + i, 200]);
  return doc.save();
}

async function widths(bytes: Uint8Array): Promise<number[]> {
  const doc = await PDFDocument.load(bytes);
  return doc.getPages().map((p) => p.getWidth());
}

// 1×1 transparent PNG
const PNG_1X1 = Uint8Array.from(
  atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII='),
  (c) => c.charCodeAt(0),
);

describe('isPdfFile', () => {
  it('accepts PDFs by type or extension', () => {
    expect(isPdfFile({ type: 'application/pdf', name: 'x' })).toBe(true);
    expect(isPdfFile({ type: '', name: 'Report.PDF' })).toBe(true);
    expect(isPdfFile({ type: 'image/png', name: 'a.png' })).toBe(false);
  });
});

describe('parsePageRanges', () => {
  it('parses single pages, ranges and open ranges', () => {
    expect(parsePageRanges('1-3, 5, 8-', 10)).toEqual([[0, 1, 2], [4], [7, 8, 9]]);
    expect(parsePageRanges('-2', 5)).toEqual([[0, 1]]);
  });

  it('supports reverse ranges and en dashes', () => {
    expect(parsePageRanges('3-1', 3)).toEqual([[2, 1, 0]]);
    expect(parsePageRanges('1–2', 3)).toEqual([[0, 1]]);
  });

  it('rejects invalid input', () => {
    expect(() => parsePageRanges('', 5)).toThrow(/at least one/);
    expect(() => parsePageRanges('abc', 5)).toThrow(/not a valid/);
    expect(() => parsePageRanges('0', 5)).toThrow(/outside/);
    expect(() => parsePageRanges('2-9', 5)).toThrow(/outside/);
  });
});

describe('chunkPages and groupLabel', () => {
  it('chunks pages', () => {
    expect(chunkPages(5, 2)).toEqual([[0, 1], [2, 3], [4]]);
    expect(chunkPages(3, 0)).toEqual([[0], [1], [2]]);
  });

  it('labels groups', () => {
    expect(groupLabel([4])).toBe('page-5');
    expect(groupLabel([0, 1, 2])).toBe('pages-1-3');
    expect(groupLabel([0, 2, 4])).toBe('pages-1_3_5');
    expect(groupLabel([0, 2, 4, 6, 8, 10, 12])).toBe('pages-1_3_5_7_9_11_etc');
    expect(groupLabel([])).toBe('empty');
  });
});

describe('PDF operations', () => {
  it('counts pages and reads page info', async () => {
    const pdf = await makePdf(3);
    expect(await getPdfPageCount(pdf)).toBe(3);
    const info = await getPdfPageInfo(pdf);
    expect(info[1]).toMatchObject({ index: 1, width: 101, height: 200, rotation: 0 });
  });

  it('rejects files that are not PDFs', async () => {
    await expect(getPdfPageCount(new TextEncoder().encode('not a pdf'))).rejects.toThrow(/could not be read/);
  });

  it('merges documents in order', async () => {
    const merged = await mergePdfs([await makePdf(2), await makePdf(1, 50)]);
    expect(await widths(merged)).toEqual([100, 101, 150]);
    await expect(mergePdfs([])).rejects.toThrow();
  });

  it('splits into groups', async () => {
    const parts = await splitPdf(await makePdf(4), [[0, 1], [3]]);
    expect(parts).toHaveLength(2);
    expect(await widths(parts[0])).toEqual([100, 101]);
    expect(await widths(parts[1])).toEqual([103]);
  });

  it('reorders, rotates and removes pages', async () => {
    const out = await reorderPdf(await makePdf(3), [{ index: 2, rotate: 90 }, { index: 0 }]);
    const doc = await PDFDocument.load(out);
    expect(doc.getPages().map((p) => p.getWidth())).toEqual([102, 100]);
    expect(doc.getPage(0).getRotation().angle).toBe(90);
    expect(doc.getPage(1).getRotation().angle).toBe(0);
    await expect(reorderPdf(await makePdf(1), [])).rejects.toThrow();
  });

  it('normalises negative rotations', async () => {
    const out = await reorderPdf(await makePdf(1), [{ index: 0, rotate: -90 }]);
    const doc = await PDFDocument.load(out);
    expect(doc.getPage(0).getRotation().angle).toBe(270);
  });

  it('creates a PDF from images', async () => {
    const out = await imagesToPdf(
      [
        { bytes: PNG_1X1, type: 'png' },
        { bytes: PNG_1X1, type: 'png' },
      ],
      { pageSize: 'a4', orientation: 'portrait', margin: 18, title: 'Album' },
    );
    const doc = await PDFDocument.load(out);
    expect(doc.getPageCount()).toBe(2);
    expect(doc.getPage(0).getWidth()).toBeCloseTo(595.28);
    expect(doc.getTitle()).toBe('Album');
  });
});

describe('computeImagePlacement', () => {
  it('fits the page to the image', () => {
    expect(computeImagePlacement(300, 200, 'fit', 'auto', 10)).toEqual({
      pageWidth: 320,
      pageHeight: 220,
      x: 10,
      y: 10,
      width: 300,
      height: 200,
    });
  });

  it('uses landscape automatically for wide images', () => {
    const p = computeImagePlacement(2000, 1000, 'a4', 'auto', 0);
    expect(p.pageWidth).toBeGreaterThan(p.pageHeight);
    expect(p.width / p.height).toBeCloseTo(2);
    expect(p.width).toBeLessThanOrEqual(p.pageWidth);
  });

  it('centers small images without enlarging them', () => {
    const p = computeImagePlacement(100, 100, 'letter', 'portrait', 36);
    expect(p).toMatchObject({ pageWidth: 612, pageHeight: 792, width: 100, height: 100, x: 256, y: 346 });
  });
});
