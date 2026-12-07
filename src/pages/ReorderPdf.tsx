import { useState } from 'react';
import { ArrowDownUp, ChevronLeft, ChevronRight, Loader2, RotateCcw, RotateCw, Trash2, Undo2 } from 'lucide-react';
import { Alert } from '../components/Alert';
import { Dropzone } from '../components/Dropzone';
import { OutputNameField } from '../components/OutputNameField';
import { PdfFileCard } from '../components/PdfFileCard';
import { ResultsPanel } from '../components/ResultsPanel';
import { SortableList } from '../components/SortableList';
import { ToolPage, Workspace } from '../components/ToolPage';
import { useSinglePdf } from '../hooks/useSinglePdf';
import { bytesToBlob } from '../lib/download';
import { ensureExtension, getBaseName } from '../lib/filename';
import { pluralize } from '../lib/format';
import { createId } from '../lib/id';
import { isPdfFile, PDF_ACCEPT, reorderPdf, type PdfPageInfo } from '../lib/pdf';
import { getTool } from '../tools';
import type { ProcessedFile } from '../types';

const tool = getTool('reorder-pdf');

interface PageItem {
  id: string;
  index: number;
  rotate: number;
  width: number;
  height: number;
  baseRotation: number;
}

function toItems(pages: PdfPageInfo[]): PageItem[] {
  return pages.map((p) => ({
    id: `page-${p.index}`,
    index: p.index,
    rotate: 0,
    width: p.width,
    height: p.height,
    baseRotation: p.rotation,
  }));
}

export default function ReorderPdf() {
  const pdf = useSinglePdf();
  const [items, setItems] = useState<PageItem[] | null>(null);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ key: string; file: ProcessedFile } | null>(null);

  // Initialise the page list once the document has been read.
  const [loadedFor, setLoadedFor] = useState<File | null>(null);
  if (pdf.pages && pdf.file && loadedFor !== pdf.file) {
    setLoadedFor(pdf.file);
    setItems(toItems(pdf.pages));
    setName(`${getBaseName(pdf.file.name)}-reordered`);
  }

  const pages = items ?? [];
  const removed = (pdf.pages?.length ?? 0) - pages.length;
  const key = JSON.stringify({ f: pdf.file?.name, p: pages.map((p) => [p.index, p.rotate]), name });
  const changed =
    removed > 0 || pages.some((p, i) => p.index !== i || p.rotate % 360 !== 0);

  const update = (id: string, fn: (p: PageItem) => PageItem) => setItems((prev) => prev && prev.map((p) => (p.id === id ? fn(p) : p)));
  const rotateAll = (deg: number) => setItems((prev) => prev && prev.map((p) => ({ ...p, rotate: p.rotate + deg })));

  const save = async () => {
    if (!pdf.file) return;
    setBusy(true);
    setError(null);
    try {
      const bytes = await reorderPdf(
        await pdf.file.arrayBuffer(),
        pages.map((p) => ({ index: p.index, rotate: p.rotate })),
      );
      setResult({
        key,
        file: {
          id: createId('reordered'),
          name: ensureExtension(name.trim() || 'reordered', 'pdf'),
          blob: bytesToBlob(bytes, 'application/pdf'),
          originalSize: pdf.file.size,
          note: pluralize(pages.length, 'page'),
        },
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Saving failed.');
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    pdf.clear();
    setItems(null);
    setLoadedFor(null);
    setResult(null);
    setError(null);
  };

  const current = result?.key === key ? result.file : null;
  const iconBtn =
    'rounded-md p-1.5 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-30 dark:text-zinc-400 dark:hover:bg-ink-800 dark:hover:text-zinc-100';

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
                onFiles={([file]) => void pdf.load(file)}
                onRejected={() => setError('Please choose a PDF file.')}
                title="Drop a PDF here"
                hint="Rearrange, rotate and delete pages"
              />
            ) : (
              <section className="card space-y-5 p-5">
                <PdfFileCard name={pdf.file.name} size={pdf.file.size} pageCount={pdf.pages?.length ?? null} error={pdf.error} onRemove={reset} />
                {pages.length > 0 && (
                  <>
                    <div className="flex flex-wrap items-center gap-2">
                      <button type="button" className="btn-secondary px-3 py-2 text-xs" onClick={() => setItems((prev) => prev && [...prev].reverse())}>
                        <ArrowDownUp className="h-3.5 w-3.5" /> Reverse
                      </button>
                      <button type="button" className="btn-secondary px-3 py-2 text-xs" onClick={() => rotateAll(90)}>
                        <RotateCw className="h-3.5 w-3.5" /> Rotate all
                      </button>
                      <button
                        type="button"
                        className="btn-ghost px-3 py-2 text-xs"
                        onClick={() => pdf.pages && setItems(toItems(pdf.pages))}
                        disabled={!changed}
                      >
                        <Undo2 className="h-3.5 w-3.5" /> Reset
                      </button>
                      <span className="ml-auto text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
                        {pluralize(pages.length, 'page')}
                        {removed > 0 && ` · ${removed} removed`}
                      </span>
                    </div>
                    <SortableList
                      label="Pages"
                      items={pages}
                      onChange={setItems}
                      className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-4"
                      itemClassName="rounded-xl"
                      renderItem={(page, h) => {
                        const angle = (((page.baseRotation + page.rotate) % 360) + 360) % 360;
                        const sideways = angle === 90 || angle === 270;
                        const ratio = sideways ? page.height / page.width : page.width / page.height;
                        return (
                          <div className="group cursor-grab rounded-xl border border-zinc-200/80 bg-zinc-50 p-2.5 active:cursor-grabbing dark:border-ink-700/70 dark:bg-ink-850">
                            <div className="flex aspect-[3/4] items-center justify-center">
                              <div
                                className="relative flex max-h-full max-w-full items-center justify-center rounded-sm bg-white shadow-sm ring-1 ring-zinc-200 transition-all dark:bg-zinc-100"
                                style={{ aspectRatio: String(ratio), width: ratio >= 0.75 ? '100%' : 'auto', height: ratio < 0.75 ? '100%' : 'auto' }}
                              >
                                <div className="absolute inset-x-[15%] top-[14%] space-y-[6%]" aria-hidden="true">
                                  <div className="h-1 rounded bg-zinc-200" />
                                  <div className="h-1 w-4/5 rounded bg-zinc-200" />
                                  <div className="h-1 w-3/5 rounded bg-zinc-200" />
                                </div>
                                <span className="text-2xl font-semibold text-zinc-800 tabular-nums">{page.index + 1}</span>
                                {angle !== 0 && (
                                  <span className="absolute right-1 bottom-1 rounded bg-brand-600 px-1 text-[10px] font-medium text-white">{angle}°</span>
                                )}
                              </div>
                            </div>
                            <div className="mt-2 flex items-center justify-between">
                              <button type="button" className={iconBtn} onClick={h.moveUp} disabled={h.isFirst} aria-label={`Move page ${page.index + 1} earlier`}>
                                <ChevronLeft className="h-4 w-4" />
                              </button>
                              <button type="button" className={iconBtn} onClick={() => update(page.id, (p) => ({ ...p, rotate: p.rotate - 90 }))} aria-label={`Rotate page ${page.index + 1} left`}>
                                <RotateCcw className="h-4 w-4" />
                              </button>
                              <button type="button" className={iconBtn} onClick={() => update(page.id, (p) => ({ ...p, rotate: p.rotate + 90 }))} aria-label={`Rotate page ${page.index + 1} right`}>
                                <RotateCw className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                className={`${iconBtn} hover:text-red-600 dark:hover:text-red-400`}
                                onClick={() => setItems((prev) => prev && prev.filter((p) => p.id !== page.id))}
                                disabled={pages.length === 1}
                                aria-label={`Delete page ${page.index + 1}`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                              <button type="button" className={iconBtn} onClick={h.moveDown} disabled={h.isLast} aria-label={`Move page ${page.index + 1} later`}>
                                <ChevronRight className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        );
                      }}
                    />
                  </>
                )}
              </section>
            )}
            {error && (
              <Alert tone="error" onDismiss={() => setError(null)}>
                {error}
              </Alert>
            )}
            {current && <ResultsPanel results={[current]} kind="pdf" zipName="fileforge-reordered.zip" compareSizes={false} onReset={reset} />}
          </>
        }
        sidebar={
          <>
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Settings</h2>
            <OutputNameField value={name} onChange={setName} />
            <p className="text-xs leading-5 text-zinc-500 dark:text-zinc-400">
              Drag pages to reorder them, or use the arrow buttons. Numbers show each page’s original position.
            </p>
            <div className="border-t border-zinc-200/80 pt-5 dark:border-ink-700/70">
              <button type="button" className="btn-accent w-full py-3" disabled={!pages.length || busy} onClick={save}>
                {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                {busy ? 'Saving…' : 'Save new PDF'}
              </button>
              {pdf.loading && <p className="mt-3 text-center text-xs text-zinc-500">Reading document…</p>}
            </div>
          </>
        }
      />
    </ToolPage>
  );
}
