/** Returns the file name without its extension. */
export function getBaseName(name: string): string {
  const dot = name.lastIndexOf('.');
  return dot > 0 ? name.slice(0, dot) : name;
}

/** Returns the lower-cased extension without the dot, or an empty string. */
export function getExtension(name: string): string {
  const dot = name.lastIndexOf('.');
  return dot > 0 && dot < name.length - 1 ? name.slice(dot + 1).toLowerCase() : '';
}

/** Removes characters that are invalid in file names on common operating systems. */
export function sanitizeFileName(name: string): string {
  // eslint-disable-next-line no-control-regex
  const cleaned = name.replace(/[<>:"/\\|?*\u0000-\u001f]/g, '_').replace(/\s+/g, ' ').trim();
  return cleaned.replace(/^\.+/, '') || 'file';
}

/** Replaces (or adds) the extension of a file name. */
export function replaceExtension(name: string, extension: string): string {
  const ext = extension.replace(/^\./, '');
  return `${getBaseName(name)}.${ext}`;
}

/** Adds a suffix before the extension: `photo.jpg` → `photo-compressed.jpg`. */
export function withSuffix(name: string, suffix: string, extension?: string): string {
  const ext = extension ?? getExtension(name);
  const base = getBaseName(name);
  return ext ? `${base}-${suffix}.${ext}` : `${base}-${suffix}`;
}

/** Makes every name in the list unique by appending ` (n)` to duplicates. */
export function dedupeNames(names: readonly string[]): string[] {
  const seen = new Map<string, number>();
  const used = new Set<string>();
  return names.map((name) => {
    const key = name.toLowerCase();
    if (!used.has(key)) {
      used.add(key);
      seen.set(key, 0);
      return name;
    }
    const ext = getExtension(name);
    const base = getBaseName(name);
    let n = seen.get(key) ?? 0;
    let candidate: string;
    do {
      n += 1;
      candidate = ext ? `${base} (${n}).${ext}` : `${base} (${n})`;
    } while (used.has(candidate.toLowerCase()));
    seen.set(key, n);
    used.add(candidate.toLowerCase());
    return candidate;
  });
}

/** Ensures a user-provided output name is safe and ends with the given extension. */
export function ensureExtension(name: string, extension: string): string {
  const safe = sanitizeFileName(name || 'file');
  return getExtension(safe) === extension.toLowerCase() ? safe : `${safe}.${extension}`;
}
