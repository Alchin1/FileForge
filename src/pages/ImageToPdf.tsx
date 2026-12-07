import { useCallback, useState } from 'react';
import { Loader2, Trash2, X } from 'lucide-react';
import { Alert } from '../components/Alert';
import { SegmentedControl } from '../components/controls';
import { Dropzone } from '../components/Dropzone';
import { ImageThumb } from '../components/ImageThumb';
import { DragHandle, MoveButtons } from '../components/MoveButtons';
import { OutputNameField } from '../components/OutputNameField';
import { ResultsPanel } from '../components/ResultsPanel';
import { SortableList } from '../components/SortableList';
import { ToolPage, Workspace } from '../components/ToolPage';
import { bytesToBlob } from '../lib/download';
import { ensureExtension } from '../lib/filename';
import { formatBytes, pluralize } from '../lib/format';
import { createId } from '../lib/id';
import { detectImageFormat, IMAGE_ACCEPT, isSupportedImage, renderImage } from '../lib/image';
import { imagesToPdf, type PageOrientation, type PageSize, type PdfImageInput } from '../lib/pdf';
import { getTool } from '../tools';
import type { InputFile, ProcessedFile } from '../types';

const tool = getTool('image-to-pdf');

const SIZE_OPTIONS = [
  { value: 'fit', label: 'Fit image' },
  { value: 'a4', label: 'A4' },
  { value: 'letter', label: 'Letter' },
] as const;

const ORIENTATION_OPTIONS = [
  { value: 'auto', label: 'Auto' },
  { value: 'portrait', label: 'Portrait' },
  { value: 'landscape', label: 'Landscape' },
] as const;

const MARGIN_OPTIONS = [
  { value: '0', label: 'None' },
  { value: '18', label: 'Small' },
  { value: '36', label: 'Large' },
] as const;

/** Prepares an image for embedding: PNGs are used as-is, everything else is normalised to JPEG. */
async function toPdfImage(file: File): Promise<PdfImageInput> {
  if (detectImageFormat(file) === 'png') {
    return { bytes: new Uint8Array(await file.arrayBuffer()), type: 'png' };
  }
  // Re-encoding applies EXIF orientation so phone photos are not sideways.
  const { blob } = await renderImage(file, { format: 'jpeg', quality: 0.92 });
  return { bytes: new Uint8Array(await blob.arrayBuffer()), type: 'jpeg' };
}

export default function ImageToPdf() {
  const [items, setItems] = useState<InputFile[]>([]);
  const [pageSize, setPageSize] = useState<PageSize>('a4');
  const [orientation, setOrientation] = useState<PageOrientation>('auto');
  const [margin, setMargin] = useState<string>('18');
  const [name, setName] = useState('images');
  const [progress, setProgress] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ key: string; file: ProcessedFile } | null>(null);

  const key = JSON.stringify({ ids: items.map((i) => i.id), pageSize, orientation, margin, name });

  const addFiles = useCallback((files: File[]) => {
    setItems((prev) => [...prev, ...files.map((file) => ({ id: createId('img'), file }))]);
    setError(null);
  }, []);

  const create = async () => {
    setError(null);
    try {
      const images: PdfImageInput[] = [];
      for (let i = 0; i < items.length; i += 1) {
        setProgress(`Preparing ${i + 1}/${items.length}…`);
        try {
          images.push(await toPdfImage(items[i].file));
        } catch (e) {
          throw new Error(`${items[i].file.name}: ${e instanceof Error ? e.message : 'could not be read'}`, { cause: e });
        }
      }
      setProgress('Building PDF…');
      const bytes = await imagesToPdf(images, {
        pageSize,
        orientation,
        margin: Number(margin),
        title: name.trim() || undefined,
      });
      setResult({
        key,
        file: {
          id: createId('pdf'),
          name: ensureExtension(name.trim() || 'images', 'pdf'),
          blob: bytesToBlob(bytes, 'application/pdf'),
          originalSize: items.reduce((s, i) => s + i.file.size, 0),
          note: pluralize(items.length, 'page'),
        },
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not create the PDF.');
    } finally {
      setProgress(null);
    }
  };

  const reset = () => {
    setItems([]);
    setResult(null);
    setError(null);
  };

  const busy = progress !== null;
  const current = result?.key === key ? result.file : null;
  const onRejected = () => setError('Some files were skipped — only JPG, PNG and WebP images are supported.');

  return (
    <ToolPage tool={tool}>
      <Workspace
        main={
          <>
            {items.length === 0 ? (
              <Dropzone accept={IMAGE_ACCEPT} isAccepted={isSupportedImage} onFiles={addFiles} onRejected={onRejected} title="Drop images here" hint="Each image becomes one page · JPG, PNG and WebP" />
            ) : (
              <section className="card p-5" aria-labelledby="img-list">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <h2 id="img-list" className="text-sm font-semibold text-ink">
                    {pluralize(items.length, 'page')}
                    <span className="font-normal text-muted"> · {formatBytes(items.reduce((s, i) => s + i.file.size, 0))}</span>
                  </h2>
                  <button type="button" className="btn-ghost px-2.5 py-1.5 text-xs" onClick={reset} disabled={busy}>
                    <Trash2 className="h-3.5 w-3.5" /> Clear all
                  </button>
                </div>
                <SortableList
                  label="Images in page order"
                  items={items}
                  onChange={setItems}
                  itemClassName="rounded-lg"
                  renderItem={(item, h) => (
                    <div className="flex items-center gap-3 rounded-lg border border-line bg-surface px-3 py-2.5">
                      <DragHandle />
                      <span className="w-5 text-center text-xs font-semibold text-faint tabular-nums">{h.index + 1}</span>
                      <ImageThumb blob={item.file} alt="" className="h-12 w-12 shrink-0 rounded-lg ring-1 ring-line" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-ink" title={item.file.name}>
                          {item.file.name}
                        </p>
                        <p className="text-xs text-muted tabular-nums">{formatBytes(item.file.size)}</p>
                      </div>
                      <MoveButtons label={item.file.name} isFirst={h.isFirst} isLast={h.isLast} onUp={h.moveUp} onDown={h.moveDown} />
                      <button
                        type="button"
                        onClick={() => setItems((prev) => prev.filter((p) => p.id !== item.id))}
                        className="rounded-lg p-2 text-faint hover:bg-subtle hover:text-ink"
                        aria-label={`Remove ${item.file.name}`}
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                />
                <div className="mt-4">
                  <Dropzone compact accept={IMAGE_ACCEPT} isAccepted={isSupportedImage} onFiles={addFiles} onRejected={onRejected} title="Add more images" enablePaste={false} />
                </div>
              </section>
            )}
            {error && (
              <Alert tone="error" onDismiss={() => setError(null)}>
                {error}
              </Alert>
            )}
            {current && <ResultsPanel results={[current]} kind="pdf" zipName="fileforge-images.zip" compareSizes={false} onReset={reset} />}
          </>
        }
        sidebar={
          <>
            <h2 className="text-sm font-semibold text-ink">Settings</h2>
            <SegmentedControl label="Page size" value={pageSize} options={SIZE_OPTIONS} onChange={setPageSize} />
            {pageSize !== 'fit' && <SegmentedControl label="Orientation" value={orientation} options={ORIENTATION_OPTIONS} onChange={setOrientation} hint="Auto picks landscape for wide images." />}
            <SegmentedControl label="Margin" value={margin} options={MARGIN_OPTIONS} onChange={setMargin} />
            <OutputNameField value={name} onChange={setName} />
            <div className="border-t border-line pt-5">
              <button type="button" className="btn-accent w-full py-3" disabled={!items.length || busy} onClick={create}>
                {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                {busy ? progress : 'Create PDF'}
              </button>
            </div>
          </>
        }
      />
    </ToolPage>
  );
}
