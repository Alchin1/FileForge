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
      className={`group relative flex flex-col items-center justify-center rounded-xl border border-dashed text-center transition-colors duration-150 ${
        compact ? 'px-4 py-6' : 'px-6 py-12 sm:py-16'
      } ${
        dragging
          ? 'border-accent bg-accent-soft/60'
          : 'border-line bg-surface hover:border-accent/50'
      }`}
    >
      <div
        className={`icon-tile mb-4 rounded-xl ${
          compact ? 'h-10 w-10' : 'h-14 w-14'
        }`}
      >
        <UploadCloud className={`${compact ? 'h-5 w-5' : 'h-6 w-6'} text-accent`} />
      </div>
      <p className={`font-semibold text-ink ${compact ? 'text-sm' : 'text-base'}`}>
        {dragging ? 'Release to add files' : title}
      </p>
      <p className="mt-1 text-sm text-muted">
        or{' '}
        <label
          htmlFor={inputId}
          className="cursor-pointer font-medium text-accent underline decoration-accent/30 underline-offset-4 hover:decoration-accent"
        >
          browse your device
        </label>
        {enablePaste && <span className="hidden sm:inline"> · paste with Ctrl/⌘ + V</span>}
      </p>
      {hint && <p className="mt-3 text-xs text-faint">{hint}</p>}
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
