import { useLayoutEffect } from 'react';

const SUFFIX = 'FileForge';

/**
 * Sets the browser tab title for the current page.
 *
 * A layout effect runs in the same commit that puts the page into the DOM, so the
 * title never lags behind the rendered content (a passive effect could run later).
 */
export function useDocumentTitle(title?: string): void {
  useLayoutEffect(() => {
    document.title = title ? `${title} — ${SUFFIX}` : `${SUFFIX} — Private file tools in your browser`;
  }, [title]);
}
