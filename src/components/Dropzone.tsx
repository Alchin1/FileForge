import { useCallback, useEffect, useId, useRef, useState, type DragEvent } from 'react';
import { UploadCloud } from 'lucide-react';

export interface DropzoneProps {
  /** Comma-separated list for the file input, e.g. `.png,image/png`. */
  accept: string;
  /** Returns true when a dropped file should be accepted. */
  isAccepted: (file: File) => boolean;
  onFiles: (files: File[]) => void;
  onRejected?: (files: File[]) => void;
  multiple?: boolean;
  title?: string;
  hint?: string;
  compact?: boolean;
  /** Listen for files pasted from the clipboard (Ctrl/⌘ + V). */
  enablePaste?: boolean;
}

export function Dropzone({
  accept,
  isAccepted,
  onFiles,
  onRejected,
  multiple = true,
  title = 'Drop files here',
  hint,
  compact = false,
  enablePaste = true,
}: DropzoneProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const depth = useRef(0);

  const handleFiles = useCallback(
    (list: FileList | File[] | null) => {
      if (!list) return;
      let files = Array.from(list);
      if (!multiple) files = files.slice(0, 1);
      const accepted = files.filter(isAccepted);
      const rejected = files.filter((f) => !isAccepted(f));
      if (accepted.length) onFiles(accepted);
      if (rejected.length) onRejected?.(rejected);
    },
    [isAccepted, multiple, onFiles, onRejected],
  );

  useEffect(() => {
    if (!enablePaste) return undefined;
    const onPaste = (event: ClipboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
      const files = event.clipboardData?.files;
      if (files && files.length > 0) {
        event.preventDefault();
        handleFiles(files);
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [enablePaste, handleFiles]);

  const onDragEnter = (e: DragEvent) => {
    e.preventDefault();
    depth.current += 1;
    setDragging(true);
  };
  const onDragLeave = (e: DragEvent) => {
    e.preventDefault();
    depth.current = Math.max(0, depth.current - 1);
    if (depth.current === 0) setDragging(false);
  };
  const onDragOver = (e: DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  };
  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    depth.current = 0;
    setDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  return (
    <div
      onDragEnter={onDragEnter}
      onDragLeave={onDragLeave}
      onDragOver={onDragOver}
      onDrop={onDrop}
      data-dragging={dragging || undefined}
      className={`group relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed text-center transition-all duration-200 ${
        compact ? 'px-4 py-6' : 'px-6 py-12 sm:py-16'
      } ${
        dragging
          ? 'scale-[1.01] border-brand-500 bg-brand-50/70 dark:bg-brand-500/10'
          : 'border-zinc-200 bg-zinc-50/60 hover:border-zinc-300 hover:bg-zinc-50 dark:border-ink-700 dark:bg-ink-900/60 dark:hover:border-zinc-600 dark:hover:bg-ink-900'
      }`}
    >
      <div
        className={`mb-4 flex items-center justify-center rounded-2xl bg-white shadow-sm ring-1 ring-zinc-200 transition-transform duration-200 group-data-dragging:-translate-y-1 dark:bg-ink-850 dark:ring-ink-700 ${
          compact ? 'h-10 w-10' : 'h-14 w-14'
        }`}
      >
        <UploadCloud className={`${compact ? 'h-5 w-5' : 'h-6 w-6'} text-brand-600 dark:text-brand-400`} />
      </div>
      <p className={`font-semibold text-zinc-900 dark:text-zinc-100 ${compact ? 'text-sm' : 'text-base'}`}>
        {dragging ? 'Release to add files' : title}
      </p>
      <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
        or{' '}
        <label
          htmlFor={inputId}
          className="cursor-pointer font-medium text-brand-600 underline-offset-4 hover:underline dark:text-brand-400"
        >
          browse your device
        </label>
        {enablePaste && <span className="hidden sm:inline"> · paste with Ctrl/⌘ + V</span>}
      </p>
      {hint && <p className="mt-3 text-xs text-zinc-400 dark:text-zinc-500">{hint}</p>}
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={accept}
        multiple={multiple}
        className="sr-only"
        data-testid="dropzone-input"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = '';
        }}
      />
    </div>
  );
}
