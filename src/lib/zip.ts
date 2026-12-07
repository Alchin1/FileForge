import JSZip from 'jszip';
import { dedupeNames, sanitizeFileName } from './filename';

export interface ZipEntry {
  name: string;
  blob: Blob;
}

/**
 * Bundles files into a ZIP archive entirely in memory.
 * Duplicate names are made unique so no file is overwritten.
 */
export async function createZip(entries: readonly ZipEntry[], onProgress?: (percent: number) => void): Promise<Blob> {
  const zip = new JSZip();
  const names = dedupeNames(entries.map((entry) => sanitizeFileName(entry.name)));
  for (let i = 0; i < entries.length; i += 1) {
    const data = new Uint8Array(await entries[i].blob.arrayBuffer());
    zip.file(names[i], data, { binary: true, date: new Date() });
  }
  const bytes = await zip.generateAsync(
    { type: 'uint8array', compression: 'DEFLATE', compressionOptions: { level: 6 } },
    (meta) => onProgress?.(meta.percent),
  );
  return new Blob([bytes as Uint8Array<ArrayBuffer>], { type: 'application/zip' });
}
