import { useCallback, useState } from 'react';
import { Loader2, Trash2 } from 'lucide-react';
import { Alert } from '../components/Alert';
import { Dropzone } from '../components/Dropzone';
import { DragHandle, MoveButtons } from '../components/MoveButtons';
import { OutputNameField } from '../components/OutputNameField';
import { PdfFileCard } from '../components/PdfFileCard';
import { ResultsPanel } from '../components/ResultsPanel';
import { SortableList } from '../components/SortableList';
import { ToolPage, Workspace } from '../components/ToolPage';
import { bytesToBlob } from '../lib/download';
import { ensureExtension } from '../lib/filename';
import { pluralize } from '../lib/format';
import { createId } from '../lib/id';
import { getPdfPageCount, isPdfFile, mergePdfs, PDF_ACCEPT } from '../lib/pdf';
import { getTool } from '../tools';
import type { ProcessedFile } from '../types';

const tool = getTool('merge-pdf');

interface PdfItem {
  id: string;
  file: File;
  pageCount: number | null;
  error: string | null;
}

export default function MergePdf() {
  const [items, setItems] = useState<PdfItem[]>([]);
  const [name, setName] = useState('merged');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ key: string; file: ProcessedFile } | null>(null);

  const key = items.map((i) => i.id).join(',') + `|${name}`;

  const addFiles = useCallback((files: File[]) => {
    const added = files.map((file) => ({ id: createId('pdf'), file, pageCount: null, error: null }));
    setItems((prev) => [...prev, ...added]);
    setError(null);
    for (const item of added) {
      item.file
        .arrayBuffer()
        .then(getPdfPageCount)
        .then((pageCount) => setItems((prev) => prev.map((p) => (p.id === item.id ? { ...p, pageCount } : p))))
        .catch((e: unknown) =>
          setItems((prev) =>
            prev.map((p) => (p.id === item.id ? { ...p, error: e instanceof Error ? e.message : 'Unreadable PDF' } : p)),
          ),
        );
    }
  }, []);

  const totalPages = items.reduce((sum, i) => sum + (i.pageCount ?? 0), 0);
  const hasErrors = items.some((i) => i.error);
  const loading = items.some((i) => i.pageCount === null && !i.error);
  const canMerge = items.length >= 2 && !hasErrors && !loading && !busy;

  const merge = async () => {
    setBusy(true);
    setError(null);
    try {
      const buffers = await Promise.all(items.map((i) => i.file.arrayBuffer()));
      const bytes = await mergePdfs(buffers);
      const blob = bytesToBlob(bytes, 'application/pdf');
      setResult({
        key,
        file: {
          id: createId('merged'),
          name: ensureExtension(name.trim() || 'merged', 'pdf'),
          blob,
          originalSize: items.reduce((s, i) => s + i.file.size, 0),
          note: pluralize(totalPages, 'page'),
        },
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Merging failed.');
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    setItems([]);
    setResult(null);
    setError(null);
  };

  const current = result?.key === key ? result.file : null;

  return (
    <ToolPage tool={tool}>
      <Workspace
        main={
          <>
            {items.length === 0 ? (
              <Dropzone
                accept={PDF_ACCEPT}
                isAccepted={isPdfFile}
                onFiles={addFiles}
                onRejected={() => setError('Only PDF files can be merged.')}
                title="Drop PDF files here"
                hint="Add two or more PDFs, then drag to set the order"
              />
            ) : (
              <section className="card p-5" aria-labelledby="merge-list">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <h2 id="merge-list" className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    {pluralize(items.length, 'document')}
                    <span className="font-normal text-zinc-500 dark:text-zinc-400"> · {pluralize(totalPages, 'page')}</span>
                  </h2>
                  <button type="button" className="btn-ghost px-2.5 py-1.5 text-xs" onClick={reset}>
                    <Trash2 className="h-3.5 w-3.5" /> Clear all
                  </button>
                </div>
                <SortableList
                  label="PDF files in merge order"
                  items={items}
                  onChange={setItems}
                  itemClassName="rounded-xl"
                  renderItem={(item, h) => (
                    <PdfFileCard
                      name={item.file.name}
                      size={item.file.size}
                      pageCount={item.pageCount}
                      error={item.error}
                      onRemove={() => setItems((prev) => prev.filter((p) => p.id !== item.id))}
                      leading={
                        <>
                          <DragHandle />
                          <span className="w-5 text-center text-xs font-semibold text-zinc-400 tabular-nums">{h.index + 1}</span>
                        </>
                      }
                      actions={
                        <MoveButtons label={item.file.name} isFirst={h.isFirst} isLast={h.isLast} onUp={h.moveUp} onDown={h.moveDown} />
                      }
                    />
                  )}
                />
                <div className="mt-4">
                  <Dropzone
                    compact
                    accept={PDF_ACCEPT}
                    isAccepted={isPdfFile}
                    onFiles={addFiles}
                    onRejected={() => setError('Only PDF files can be merged.')}
                    title="Add more PDFs"
                    enablePaste={false}
                  />
                </div>
              </section>
            )}
            {error && (
              <Alert tone="error" onDismiss={() => setError(null)}>
                {error}
              </Alert>
            )}
            {current && <ResultsPanel results={[current]} kind="pdf" zipName="fileforge-merged.zip" compareSizes={false} onReset={reset} />}
          </>
        }
        sidebar={
          <>
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Settings</h2>
            <OutputNameField value={name} onChange={setName} />
            <p className="text-xs leading-5 text-zinc-500 dark:text-zinc-400">
              Drag files or use the arrows to change the order. Pages are copied exactly as they are, including links and
              form fields where possible.
            </p>
            <div className="border-t border-zinc-200/80 pt-5 dark:border-ink-700/70">
              <button type="button" className="btn-accent w-full py-3" disabled={!canMerge} onClick={merge}>
                {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                {busy ? 'Merging…' : `Merge ${items.length > 0 ? pluralize(items.length, 'PDF') : 'PDFs'}`}
              </button>
              {items.length === 1 && <p className="mt-3 text-center text-xs text-zinc-500">Add at least one more PDF.</p>}
              {hasErrors && <p className="mt-3 text-center text-xs text-red-600 dark:text-red-400">Remove unreadable files to continue.</p>}
            </div>
          </>
        }
      />
    </ToolPage>
  );
}
