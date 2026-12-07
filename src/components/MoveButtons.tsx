import { ChevronDown, ChevronUp, GripVertical } from 'lucide-react';

interface MoveButtonsProps {
  label: string;
  isFirst: boolean;
  isLast: boolean;
  onUp: () => void;
  onDown: () => void;
}

export function DragHandle() {
  return <GripVertical className="h-4 w-4 shrink-0 cursor-grab text-zinc-300 active:cursor-grabbing dark:text-zinc-600" aria-hidden="true" />;
}

/** Up/down buttons so lists can be reordered without drag and drop (keyboard, touch). */
export function MoveButtons({ label, isFirst, isLast, onUp, onDown }: MoveButtonsProps) {
  const cls =
    'rounded-md p-1 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 disabled:opacity-30 disabled:hover:bg-transparent dark:hover:bg-ink-800 dark:hover:text-zinc-200';
  return (
    <div className="flex flex-col">
      <button type="button" className={cls} onClick={onUp} disabled={isFirst} aria-label={`Move ${label} up`}>
        <ChevronUp className="h-4 w-4" />
      </button>
      <button type="button" className={cls} onClick={onDown} disabled={isLast} aria-label={`Move ${label} down`}>
        <ChevronDown className="h-4 w-4" />
      </button>
    </div>
  );
}
