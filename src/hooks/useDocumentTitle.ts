import { useEffect } from 'react';

const SUFFIX = 'FileForge';

/** Sets the browser tab title for the current page. */
export function useDocumentTitle(title?: string): void {
  useEffect(() => {
    document.title = title ? `${title} — ${SUFFIX}` : `${SUFFIX} — Private file tools in your browser`;
  }, [title]);
}
