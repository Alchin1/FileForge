import { useState, type ReactNode } from 'react';
import { moveItem } from '../lib/array';

export interface SortableHelpers {
  index: number;
  isFirst: boolean;
  isLast: boolean;
  moveUp: () => void;
  moveDown: () => void;
  dragging: boolean;
}

interface SortableListProps<T extends { id: string }> {
  items: readonly T[];
  onChange: (items: T[]) => void;
  renderItem: (item: T, helpers: SortableHelpers) => ReactNode;
  label: string;
  className?: string;
  itemClassName?: string;
}

/**
 * A list that can be reordered with drag and drop (pointer devices) and with
 * move buttons (keyboard and touch), exposed through `renderItem` helpers.
 */
export function SortableList<T extends { id: string }>({
  items,
  onChange,
  renderItem,
  label,
  className = 'space-y-2',
  itemClassName = '',
}: SortableListProps<T>) {
  const [dragId, setDragId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);

  const move = (from: number, to: number) => {
    if (to < 0 || to >= items.length) return;
    onChange(moveItem(items, from, to));
  };

  return (
    <ul className={className} aria-label={label}>
      {items.map((item, index) => (
        <li
          key={item.id}
          draggable
          onDragStart={(e) => {
            setDragId(item.id);
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/plain', item.id);
          }}
          onDragOver={(e) => {
            if (!dragId) return;
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            if (overId !== item.id) setOverId(item.id);
          }}
          onDrop={(e) => {
            if (!dragId) return;
            e.preventDefault();
            e.stopPropagation();
            const from = items.findIndex((i) => i.id === dragId);
            if (from >= 0) move(from, index);
            setDragId(null);
            setOverId(null);
          }}
          onDragEnd={() => {
            setDragId(null);
            setOverId(null);
          }}
          className={`transition-all ${dragId === item.id ? 'opacity-40' : ''} ${
            overId === item.id && dragId !== item.id ? 'ring-2 ring-brand-500 ring-offset-2 ring-offset-white dark:ring-offset-ink-950' : ''
          } ${itemClassName}`}
        >
          {renderItem(item, {
            index,
            isFirst: index === 0,
            isLast: index === items.length - 1,
            moveUp: () => move(index, index - 1),
            moveDown: () => move(index, index + 1),
            dragging: dragId === item.id,
          })}
        </li>
      ))}
    </ul>
  );
}
