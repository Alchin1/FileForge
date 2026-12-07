import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Alert } from '../components/Alert';
import { NumberField, SegmentedControl } from '../components/controls';
import { Dropzone } from '../components/Dropzone';
import { PdfFileCard } from '../components/PdfFileCard';
import { ResultsPanel } from '../components/ResultsPanel';
import { ToolPage, Workspace } from '../components/ToolPage';
import { useSinglePdf } from '../hooks/useSinglePdf';
import { bytesToBlob } from '../lib/download';
import { getBaseName } from '../lib/filename';
import { pluralize } from '../lib/format';
import { createId } from '../lib/id';
import { chunkPages, groupLabel, isPdfFile, parsePageRanges, PDF_ACCEPT, splitPdf } from '../lib/pdf';
import { getTool } from '../tools';
import type { ProcessedFile } from '../types';

const tool = getTool('split-pdf');

type Mode = 'all' | 'ranges' | 'chunks' | 'extract';

const MODE_OPTIONS = [
  { value: 'all', label: 'Every page' },
  { value: 'ranges', label: 'Ranges' },
  { value: 'chunks', label: 'Chunks' },
  { value: 'extract', label: 'Extract' },
] as const;

function planGroups(mode: Mode, pageCount: number, ranges: string, chunk: number | '', extract: string): number[][] {
  switch (mode) {
    case 'all':
      return chunkPages(pageCount, 1);
    case 'chunks':
      if (!chunk || chunk < 1) throw new Error('Enter how many pages each file should have.');
      return chunkPages(pageCount, chunk);
    case 'ranges':
      return parsePageRanges(ranges, pageCount);
    case 'extract':
      return [parsePageRanges(extract, pageCount).flat()];
  }
}

export default function SplitPdf() {
  const pdf = useSinglePdf();
  const [mode, setMode] = useState<Mode>('all');
  const [ranges, setRanges] = useState('1-2, 3-');
  const [chunk, setChunk] = useState<number | ''>(2);
  const [extract, setExtract] = useState('1, 3');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ key: string; files: ProcessedFile[] } | null>(null);

  const pageCount = pdf.pages?.length ?? 0;
  let groups: number[][] = [];
  let planError: string | null = null;
  if (pageCount > 0) {
    try {
      groups = planGroups(mode, pageCount, ranges, chunk, extract);
    } catch (e) {
      planError = e instanceof Error ? e.message : 'Invalid selection.';
    }
  }

  const key = JSON.stringify({ name: pdf.file?.name, size: pdf.file?.size, groups });

  const split = async () => {
    if (!pdf.file) return;
    setBusy(true);
    setError(null);
    try {
      const outputs = await splitPdf(await pdf.file.arrayBuffer(), groups);
      const base = getBaseName(pdf.file.name);
      const files = outputs.map((bytes, i) => ({
        id: createId('split'),
        name: `${base}-${groupLabel(groups[i])}.pdf`,
        blob: bytesToBlob(bytes, 'application/pdf'),
        originalSize: pdf.file!.size,
        note: pluralize(groups[i].length, 'page'),
      }));
      setResult({ key, files });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Splitting failed.');
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    pdf.clear();
    setResult(null);
    setError(null);
  };

  const current = result?.key === key ? result.files : null;

  return (
    <ToolPage tool={tool}>
      <Workspace
        main={
          <>
            {!pdf.file ? (
              <Dropzone
                accept={PDF_ACCEPT}
                isAccepted={isPdfFile}
                multiple={false}
                onFiles={([file]) => {
                  setResult(null);
                  void pdf.load(file);
                }}
                onRejected={() => setError('Please choose a PDF file.')}
                title="Drop a PDF here"
                hint="One PDF at a time"
              />
            ) : (
              <section className="card space-y-4 p-5">
                <PdfFileCard name={pdf.file.name} size={pdf.file.size} pageCount={pdf.pages?.length ?? null} error={pdf.error} onRemove={reset} />
                {pageCount > 0 && !planError && (
                  <div>
                    <p className="label">Preview</p>
                    <ul className="flex flex-wrap gap-2">
                      {groups.slice(0, 40).map((g, i) => (
                        <li
                          key={i}
                          className="rounded-lg bg-zinc-100 px-2.5 py-1 font-mono text-xs text-zinc-700 tabular-nums dark:bg-ink-800 dark:text-zinc-300"
                        >
                          {g.length === 1 ? `p${g[0] + 1}` : groupLabel(g).replace('pages-', 'p').replaceAll('_', ',')}
                        </li>
                      ))}
                      {groups.length > 40 && <li className="px-1 py-1 text-xs text-zinc-500">+{groups.length - 40} more</li>}
                    </ul>
                  </div>
                )}
              </section>
            )}
            {error && (
              <Alert tone="error" onDismiss={() => setError(null)}>
                {error}
              </Alert>
            )}
            {current && <ResultsPanel results={current} kind="pdf" zipName={`${getBaseName(pdf.file?.name ?? 'split')}-split.zip`} compareSizes={false} onReset={reset} />}
          </>
        }
        sidebar={
          <>
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Settings</h2>
            <SegmentedControl label="Split mode" value={mode} options={MODE_OPTIONS} onChange={setMode} />
            {mode === 'all' && <p className="text-xs leading-5 text-zinc-500 dark:text-zinc-400">Every page becomes its own PDF.</p>}
            {mode === 'ranges' && (
              <div>
                <label className="label" htmlFor="ranges">
                  Page ranges
                </label>
                <input id="ranges" className="input font-mono" value={ranges} onChange={(e) => setRanges(e.target.value)} spellCheck={false} />
                <p className="mt-1.5 text-xs leading-5 text-zinc-500 dark:text-zinc-400">
                  Each comma-separated range becomes a file. Example: <code className="font-mono">1-3, 4, 5-</code>
                </p>
              </div>
            )}
            {mode === 'chunks' && <NumberField label="Pages per file" value={chunk} onChange={setChunk} max={9999} />}
            {mode === 'extract' && (
              <div>
                <label className="label" htmlFor="extract">
                  Pages to extract
                </label>
                <input id="extract" className="input font-mono" value={extract} onChange={(e) => setExtract(e.target.value)} spellCheck={false} />
                <p className="mt-1.5 text-xs leading-5 text-zinc-500 dark:text-zinc-400">
                  Selected pages are combined into one new PDF. Example: <code className="font-mono">1, 3-5</code>
                </p>
              </div>
            )}
            {planError && <p className="text-xs text-red-600 dark:text-red-400">{planError}</p>}
            <div className="border-t border-zinc-200/80 pt-5 dark:border-ink-700/70">
              <button
                type="button"
                className="btn-accent w-full py-3"
                disabled={!pageCount || Boolean(planError) || busy}
                onClick={split}
              >
                {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                {busy ? 'Splitting…' : pageCount && !planError ? `Create ${pluralize(groups.length, 'PDF')}` : 'Split PDF'}
              </button>
              {pdf.loading && <p className="mt-3 text-center text-xs text-zinc-500">Reading document…</p>}
            </div>
          </>
        }
      />
    </ToolPage>
  );
}
