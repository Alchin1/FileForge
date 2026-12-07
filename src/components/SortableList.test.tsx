import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SortableList } from './SortableList';

const items = [
  { id: 'a', label: 'Alpha' },
  { id: 'b', label: 'Beta' },
  { id: 'c', label: 'Gamma' },
];

function setup(onChange = vi.fn()) {
  render(
    <SortableList
      label="Items"
      items={items}
      onChange={onChange}
      renderItem={(item, h) => (
        <div>
          {item.label}
          <button onClick={h.moveUp} disabled={h.isFirst}>
            up {item.label}
          </button>
          <button onClick={h.moveDown} disabled={h.isLast}>
            down {item.label}
          </button>
        </div>
      )}
    />,
  );
  return onChange;
}

describe('SortableList', () => {
  it('moves items with buttons', () => {
    const onChange = setup();
    fireEvent.click(screen.getByText('down Alpha'));
    expect(onChange).toHaveBeenCalledWith([items[1], items[0], items[2]]);
    expect(screen.getByText('up Alpha')).toBeDisabled();
    expect(screen.getByText('down Gamma')).toBeDisabled();
  });

  it('moves items with drag and drop', () => {
    const onChange = setup();
    const [first, , third] = screen.getAllByRole('listitem');
    const dataTransfer = { setData: vi.fn(), effectAllowed: '', dropEffect: '' };
    fireEvent.dragStart(first, { dataTransfer });
    fireEvent.dragOver(third, { dataTransfer });
    fireEvent.drop(third, { dataTransfer });
    expect(onChange).toHaveBeenCalledWith([items[1], items[2], items[0]]);
  });
});
