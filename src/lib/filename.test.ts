import { describe, expect, it } from 'vitest';
import { dedupeNames, ensureExtension, getBaseName, getExtension, replaceExtension, sanitizeFileName, withSuffix } from './filename';

describe('file name helpers', () => {
  it('splits base names and extensions', () => {
    expect(getBaseName('photo.final.JPG')).toBe('photo.final');
    expect(getExtension('photo.final.JPG')).toBe('jpg');
    expect(getBaseName('.env')).toBe('.env');
    expect(getExtension('README')).toBe('');
    expect(getExtension('trailing.')).toBe('');
  });

  it('replaces extensions', () => {
    expect(replaceExtension('image.png', 'webp')).toBe('image.webp');
    expect(replaceExtension('image', '.jpg')).toBe('image.jpg');
  });

  it('adds suffixes before the extension', () => {
    expect(withSuffix('cat.jpeg', 'compressed')).toBe('cat-compressed.jpeg');
    expect(withSuffix('cat.png', 'small', 'webp')).toBe('cat-small.webp');
    expect(withSuffix('notes', 'v2')).toBe('notes-v2');
  });

  it('sanitizes unsafe characters', () => {
    expect(sanitizeFileName('a/b\\c:d*e?.png')).toBe('a_b_c_d_e_.png');
    expect(sanitizeFileName('  ..hidden  ')).toBe('hidden');
    expect(sanitizeFileName('')).toBe('file');
  });

  it('ensures an extension', () => {
    expect(ensureExtension('report', 'pdf')).toBe('report.pdf');
    expect(ensureExtension('report.PDF', 'pdf')).toBe('report.PDF');
    expect(ensureExtension('', 'pdf')).toBe('file.pdf');
  });

  it('de-duplicates names case-insensitively', () => {
    expect(dedupeNames(['a.png', 'b.png', 'A.png', 'a.png', 'a (1).png'])).toEqual([
      'a.png',
      'b.png',
      'A (1).png',
      'a (2).png',
      'a (1) (1).png',
    ]);
  });
});
