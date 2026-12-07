import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { Loader2, Plus, Trash2, X } from 'lucide-react';
import { formatBytes, pluralize } from '../lib/format';
import { createId } from '../lib/id';
import { IMAGE_ACCEPT, isSupportedImage } from '../lib/image';
import type { ToolDefinition } from '../tools';
import type { InputFile, ProcessedFile } from '../types';
import { Alert } from './Alert';
import { Dropzone } from './Dropzone';
import { ImageThumb } from './ImageThumb';
import { ResultsPanel } from './ResultsPanel';
import { ToolPage, Workspace } from './ToolPage';

export type ImageProcessor = (file: File) => Promise<Omit<ProcessedFile, 'id' | 'originalSize' | 'originalName'>>;

interface ImageBatchToolProps {
  tool: ToolDefinition;
  /** Settings controls rendered in the sidebar. */
  settings: ReactNode;
  /** Serialised settings; results are discarded when this changes. */
  settingsKey: string;
  actionLabel: string;
  process: ImageProcessor;
  /** Optional editor rendered above the file grid, e.g. the crop editor. */
  renderWorkspace?: (activeFile: InputFile | undefined) => ReactNode;
  emptyHint?: string;
  /** When set, the action button is disabled and this message is shown. */
  blockedReason?: string;
}

interface RunState {
  key: string;
  results: ProcessedFile[];
  errors: { name: string; message: string }[];
}

const nextFrame = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

/** Generic batch workflow shared by all image tools: add files → configure → process → download. */
export function ImageBatchTool({
  tool,
  settings,
  settingsKey,
  actionLabel,
  process,
  renderWorkspace,
  emptyHint = 'JPG, PNG and WebP · add as many files as you like',
  blockedReason,
}: ImageBatchToolProps) {
  const [files, setFiles] = useState<InputFile[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [run, setRun] = useState<RunState | null>(null);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const runKey = useMemo(() => `${settingsKey}|${files.map((f) => f.id).join(',')}`, [settingsKey, files]);
  const current = run && run.key === runKey ? run : null;
  const stale = run !== null && !current && files.length > 0;
  const activeFile = files.find((f) => f.id === activeId) ?? files[0];

  const addFiles = useCallback((added: File[]) => {
    const items = added.map((file) => ({ id: createId('img'), file }));
    setFiles((prev) => [...prev, ...items]);
    setNotice(null);
  }, []);

  const onRejected = useCallback((rejected: File[]) => {
    setNotice(
      `${pluralize(rejected.length, 'file was', 'files were')} skipped because ${rejected.length === 1 ? 'it is' : 'they are'} not JPG, PNG or WebP.`,
    );
  }, []);

  const removeFile = (id: string) => setFiles((prev) => prev.filter((f) => f.id !== id));

  const reset = () => {
    setFiles([]);
    setRun(null);
    setNotice(null);
    setActiveId(null);
  };

  const start = async () => {
    const key = runKey;
    const results: ProcessedFile[] = [];
    const errors: RunState['errors'] = [];
    setProgress({ done: 0, total: files.length });
    for (let i = 0; i < files.length; i += 1) {
      const { file, id } = files[i];
      try {
        const output = await process(file);
        results.push({ ...output, id: `${id}-out`, originalSize: file.size, originalName: file.name });
      } catch (error) {
        errors.push({ name: file.name, message: error instanceof Error ? error.message : 'Unknown error' });
      }
      setProgress({ done: i + 1, total: files.length });
      await nextFrame();
    }
    setRun({ key, results, errors });
    setProgress(null);
  };

  const busy = progress !== null;
  const hasFiles = files.length > 0;

  const main = (
    <>
      {!hasFiles ? (
        <Dropzone accept={IMAGE_ACCEPT} isAccepted={isSupportedImage} onFiles={addFiles} onRejected={onRejected} hint={emptyHint} title="Drop images here" />
      ) : (
        <>
          {renderWorkspace?.(activeFile)}
          <section className="card p-5" aria-labelledby="input-heading">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 id="input-heading" className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {pluralize(files.length, 'image')}{' '}
                <span className="font-normal text-zinc-500 dark:text-zinc-400">
                  · {formatBytes(files.reduce((sum, f) => sum + f.file.size, 0))}
                </span>
              </h2>
              <button type="button" className="btn-ghost px-2.5 py-1.5 text-xs" onClick={reset} disabled={busy}>
                <Trash2 className="h-3.5 w-3.5" />
                Clear all
              </button>
            </div>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {files.map((item) => {
                const selected = renderWorkspace && item.id === activeFile?.id;
                return (
                  <li key={item.id} className="group relative">
                    <button
                      type="button"
                      onClick={() => setActiveId(item.id)}
                      className={`block w-full overflow-hidden rounded-xl text-left ring-1 transition-all ${
                        selected
                          ? 'ring-2 ring-brand-500'
                          : 'ring-zinc-200 hover:ring-zinc-300 dark:ring-ink-700 dark:hover:ring-zinc-600'
                      }`}
                      aria-pressed={renderWorkspace ? selected : undefined}
                      aria-label={renderWorkspace ? `Select ${item.file.name}` : item.file.name}
                    >
                      <ImageThumb blob={item.file} alt="" className="aspect-square w-full" />
                      <div className="bg-white px-2.5 py-2 dark:bg-ink-850">
                        <p className="truncate text-xs font-medium text-zinc-800 dark:text-zinc-200" title={item.file.name}>
                          {item.file.name}
                        </p>
                        <p className="text-[11px] text-zinc-500 tabular-nums">{formatBytes(item.file.size)}</p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFile(item.id)}
                      disabled={busy}
                      className="absolute top-1.5 right-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-zinc-600 opacity-100 shadow-sm ring-1 ring-zinc-200 backdrop-blur transition-opacity hover:text-zinc-900 sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100 dark:bg-ink-850/90 dark:text-zinc-300 dark:ring-ink-700"
                      aria-label={`Remove ${item.file.name}`}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </li>
                );
              })}
              <li>
                <label className="flex aspect-square h-full cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-zinc-200 text-sm text-zinc-500 transition-colors hover:border-brand-400 hover:text-brand-600 dark:border-ink-700 dark:text-zinc-400 dark:hover:border-brand-500 dark:hover:text-brand-400">
                  <Plus className="h-5 w-5" />
                  Add more
                  <input
                    type="file"
                    accept={IMAGE_ACCEPT}
                    multiple
                    className="sr-only"
                    onChange={(e) => {
                      const list = Array.from(e.target.files ?? []);
                      const ok = list.filter(isSupportedImage);
                      if (ok.length) addFiles(ok);
                      if (ok.length < list.length) onRejected(list.filter((f) => !isSupportedImage(f)));
                      e.target.value = '';
                    }}
                  />
                </label>
              </li>
            </ul>
          </section>
        </>
      )}

      {notice && (
        <Alert tone="info" onDismiss={() => setNotice(null)}>
          {notice}
        </Alert>
      )}

      {current && current.errors.length > 0 && (
        <Alert tone="error">
          <p className="font-medium">{pluralize(current.errors.length, 'file')} could not be processed:</p>
          <ul className="mt-1 list-disc pl-4">
            {current.errors.map((e, i) => (
              <li key={i}>
                <span className="font-medium">{e.name}</span> — {e.message}
              </li>
            ))}
          </ul>
        </Alert>
      )}

      {current && (
        <ResultsPanel results={current.results} kind="image" zipName={`fileforge-${tool.slug}.zip`} onReset={reset} />
      )}
    </>
  );

  const sidebar = (
    <>
      <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Settings</h2>
      {settings}
      <div className="border-t border-zinc-200/80 pt-5 dark:border-ink-700/70">
        <button type="button" className="btn-accent w-full py-3" disabled={!hasFiles || busy || Boolean(blockedReason)} onClick={start}>
          {busy ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Processing {progress.done}/{progress.total}…
            </>
          ) : (
            <>
              {actionLabel}
              {hasFiles && ` (${files.length})`}
            </>
          )}
        </button>
        {busy && (
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-zinc-100 dark:bg-ink-800" role="progressbar" aria-valuenow={progress.done} aria-valuemax={progress.total}>
            <div className="h-full rounded-full bg-brand-600 transition-[width]" style={{ width: `${(progress.done / progress.total) * 100}%` }} />
          </div>
        )}
        {stale && !busy && (
          <p className="mt-3 text-center text-xs text-zinc-500 dark:text-zinc-400">Settings or files changed — run again to update results.</p>
        )}
        {blockedReason && hasFiles && (
          <p className="mt-3 text-center text-xs text-amber-600 dark:text-amber-400">{blockedReason}</p>
        )}
        {!hasFiles && <p className="mt-3 text-center text-xs text-zinc-500 dark:text-zinc-400">Add images to get started.</p>}
      </div>
    </>
  );

  return (
    <ToolPage tool={tool}>
      <Workspace main={main} sidebar={sidebar} />
    </ToolPage>
  );
}
