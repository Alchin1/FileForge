import { useRef, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react';
import { useObjectUrl } from '../hooks/useObjectUrl';
import { moveCropRect, resizeCropRect, type CropHandle, type FracRect } from '../lib/crop';
import type { Dimensions } from '../lib/image';

interface CropEditorProps {
  image: Blob;
  rect: FracRect;
  onChange: (rect: FracRect) => void;
  /** Aspect ratio of the selection in fractional units (see `fractionalAspect`), or null for free-form. */
  fracAspect: number | null;
  onImageSize: (size: Dimensions) => void;
}

const HANDLES: { id: CropHandle; className: string; cursor: string }[] = [
  { id: 'nw', className: '-top-1.5 -left-1.5', cursor: 'nwse-resize' },
  { id: 'ne', className: '-top-1.5 -right-1.5', cursor: 'nesw-resize' },
  { id: 'sw', className: '-bottom-1.5 -left-1.5', cursor: 'nesw-resize' },
  { id: 'se', className: '-right-1.5 -bottom-1.5', cursor: 'nwse-resize' },
];

/** Interactive crop selection with move and corner-resize via pointer, plus arrow-key nudging. */
export function CropEditor({ image, rect, onChange, fracAspect, onImageSize }: CropEditorProps) {
  const url = useObjectUrl(image);
  const frameRef = useRef<HTMLDivElement>(null);

  const startDrag = (event: ReactPointerEvent, mode: 'move' | CropHandle) => {
    const frame = frameRef.current;
    if (!frame) return;
    event.preventDefault();
    event.stopPropagation();
    const bounds = frame.getBoundingClientRect();
    const startX = event.clientX;
    const startY = event.clientY;
    const startRect = rect;

    const onMove = (e: PointerEvent) => {
      const dx = (e.clientX - startX) / bounds.width;
      const dy = (e.clientY - startY) / bounds.height;
      onChange(mode === 'move' ? moveCropRect(startRect, dx, dy) : resizeCropRect(startRect, mode, dx, dy, fracAspect));
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const step = event.shiftKey ? 0.05 : 0.01;
    const deltas: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    const delta = deltas[event.key];
    if (!delta) return;
    event.preventDefault();
    onChange(moveCropRect(rect, delta[0], delta[1]));
  };

  const boxStyle = {
    left: `${rect.x * 100}%`,
    top: `${rect.y * 100}%`,
    width: `${rect.w * 100}%`,
    height: `${rect.h * 100}%`,
  };

  return (
    <div className="card flex items-center justify-center overflow-hidden p-4 sm:p-6">
      <div ref={frameRef} className="checkerboard relative inline-block max-w-full touch-none select-none">
        {url && (
          <img
            src={url}
            alt="Image being cropped"
            draggable={false}
            onLoad={(e) => onImageSize({ width: e.currentTarget.naturalWidth, height: e.currentTarget.naturalHeight })}
            className="block max-h-[60vh] w-auto max-w-full"
          />
        )}
        {/* Dimming mask lives in its own clipped layer so the handles are never cut off. */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div className="absolute shadow-[0_0_0_9999px_rgba(9,9,11,0.55)]" style={boxStyle} />
        </div>
        <div className="absolute inset-0">
          <div
            role="slider"
            tabIndex={0}
            aria-label="Crop area. Use arrow keys to move, hold Shift for bigger steps."
            aria-valuetext={`${Math.round(rect.w * 100)}% by ${Math.round(rect.h * 100)}% at ${Math.round(rect.x * 100)}%, ${Math.round(rect.y * 100)}%`}
            onKeyDown={onKeyDown}
            onPointerDown={(e) => startDrag(e, 'move')}
            className="absolute cursor-move border-2 border-white outline-none focus-visible:border-brand-400"
            style={boxStyle}
          >
            <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
              {Array.from({ length: 9 }, (_, i) => (
                <div key={i} className="border-[0.5px] border-white/30" />
              ))}
            </div>
            {HANDLES.map((handle) => (
              <span
                key={handle.id}
                onPointerDown={(e) => startDrag(e, handle.id)}
                style={{ cursor: handle.cursor }}
                className={`absolute h-4 w-4 rounded-full border-2 border-brand-600 bg-white shadow ${handle.className}`}
                aria-hidden="true"
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
