// @vitest-environment node
import JSZip from 'jszip';
import { describe, expect, it } from 'vitest';
import { createZip } from './zip';

describe('createZip', () => {
  it('bundles files and keeps duplicate names unique', async () => {
    const progress: number[] = [];
    const zip = await createZip(
      [
        { name: 'a.txt', blob: new Blob(['first']) },
        { name: 'a.txt', blob: new Blob(['second']) },
        { name: 'bad/name?.txt', blob: new Blob(['third']) },
      ],
      (p) => progress.push(p),
    );
    expect(zip.type).toBe('application/zip');

    const archive = await JSZip.loadAsync(await zip.arrayBuffer());
    const names = Object.keys(archive.files).sort();
    expect(names).toEqual(['a (1).txt', 'a.txt', 'bad_name_.txt']);
    expect(await archive.file('a.txt')!.async('string')).toBe('first');
    expect(await archive.file('a (1).txt')!.async('string')).toBe('second');
    expect(progress.at(-1)).toBe(100);
  });
});
