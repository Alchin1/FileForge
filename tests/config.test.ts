// @vitest-environment node
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (file: string) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');

describe('deployment configuration', () => {
  const vercel = JSON.parse(read('vercel.json')) as {
    rewrites: { source: string; destination: string }[];
    headers: { source: string; headers: { key: string; value: string }[] }[];
  };
  const csp = vercel.headers.flatMap((h) => h.headers).find((h) => h.key === 'Content-Security-Policy')!.value;

  it('allows the inline theme script through its CSP hash', () => {
    const html = read('index.html');
    const inline = /<script>([\s\S]*?)<\/script>/.exec(html)![1];
    const hash = createHash('sha256').update(inline).digest('base64');
    expect(csp).toContain(`'sha256-${hash}'`);
  });

  it('blocks third-party connections so files cannot be sent anywhere', () => {
    expect(csp).toMatch(/default-src 'self'/);
    expect(csp).toMatch(/connect-src 'self' blob: data:/);
    expect(csp).toMatch(/frame-ancestors 'none'/);
  });

  it('rewrites client-side routes to the SPA entry point', () => {
    // Vercel serves files that exist (assets, favicon) before applying rewrites,
    // so a catch-all rewrite only affects client-side routes such as /tools/merge-pdf.
    expect(vercel.rewrites).toEqual([{ source: '/(.*)', destination: '/index.html' }]);
  });
});
