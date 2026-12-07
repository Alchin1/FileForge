import { ChevronDown, ChevronUp, GripVertical } from 'lucide-react';

interface MoveButtonsProps {
  label: string;
  isFirst: boolean;
  isLast: boolean;
  onUp: () => void;
  onDown: () => void;
}

export function DragHandle() {
  return <GripVertical className="h-4 w-4 shrink-0 cursor-grab text-faint active:cursor-grabbing" aria-hidden="true" />;
}

/** Up/down buttons so lists can be reordered without drag and drop (keyboard, touch). */
export function MoveButtons({ label, isFirst, isLast, onUp, onDown }: MoveButtonsProps) {
  const cls =
    'rounded-md p-1 text-faint transition-colors hover:bg-subtle hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent';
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
