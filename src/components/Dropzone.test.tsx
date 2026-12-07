import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { isSupportedImage } from '../lib/image';
import { Dropzone } from './Dropzone';

const png = new File(['x'], 'a.png', { type: 'image/png' });
const pdf = new File(['x'], 'b.pdf', { type: 'application/pdf' });

describe('Dropzone', () => {
  it('accepts matching files and reports rejected ones from the file picker', () => {
    const onFiles = vi.fn();
    const onRejected = vi.fn();
    render(<Dropzone accept="image/*" isAccepted={isSupportedImage} onFiles={onFiles} onRejected={onRejected} title="Drop images" />);

    fireEvent.change(screen.getByTestId('dropzone-input'), { target: { files: [png, pdf] } });
    expect(onFiles).toHaveBeenCalledWith([png]);
    expect(onRejected).toHaveBeenCalledWith([pdf]);
  });

  it('handles dropped files and limits to one when not multiple', () => {
    const onFiles = vi.fn();
    render(<Dropzone accept="*" isAccepted={() => true} onFiles={onFiles} multiple={false} title="Drop" />);
    const zone = screen.getByText('Drop').closest('div')!;

    fireEvent.dragEnter(zone, { dataTransfer: { files: [] } });
    expect(screen.getByText('Release to add files')).toBeInTheDocument();

    fireEvent.drop(zone, { dataTransfer: { files: [png, pdf] } });
    expect(onFiles).toHaveBeenCalledWith([png]);
    expect(screen.getByText('Drop')).toBeInTheDocument();
  });

  it('accepts pasted files', () => {
    const onFiles = vi.fn();
    render(<Dropzone accept="*" isAccepted={() => true} onFiles={onFiles} />);
    const event = new Event('paste', { bubbles: true, cancelable: true }) as Event & { clipboardData: unknown };
    event.clipboardData = { files: [png] };
    window.dispatchEvent(event);
    expect(onFiles).toHaveBeenCalledWith([png]);
  });
});
