import { useCallback, useRef, useState } from 'react';
import { getPdfPageInfo, type PdfPageInfo } from '../lib/pdf';

export interface SinglePdfState {
  file: File | null;
  pages: PdfPageInfo[] | null;
  error: string | null;
  loading: boolean;
}

/** Loads one PDF and reads its page information. Later loads cancel earlier ones. */
export function useSinglePdf() {
  const [state, setState] = useState<SinglePdfState>({ file: null, pages: null, error: null, loading: false });
  const token = useRef(0);

  const load = useCallback(async (file: File) => {
    token.current += 1;
    const mine = token.current;
    setState({ file, pages: null, error: null, loading: true });
    try {
      const pages = await getPdfPageInfo(await file.arrayBuffer());
      if (mine === token.current) setState({ file, pages, error: null, loading: false });
    } catch (e) {
      if (mine === token.current) {
        setState({ file, pages: null, error: e instanceof Error ? e.message : 'Unreadable PDF', loading: false });
      }
    }
  }, []);

  const clear = useCallback(() => {
    token.current += 1;
    setState({ file: null, pages: null, error: null, loading: false });
  }, []);

  return { ...state, load, clear };
}
