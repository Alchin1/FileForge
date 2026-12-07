import { useState } from 'react';
import { Field, RangeField, SegmentedControl } from '../components/controls';
import { ImageBatchTool, type ImageProcessor } from '../components/ImageBatchTool';
import { replaceExtension } from '../lib/filename';
import { IMAGE_FORMATS, renderImage, type ImageFormat } from '../lib/image';
import { getTool } from '../tools';

const tool = getTool('convert-image');

const FORMAT_OPTIONS = [
  { value: 'jpeg', label: 'JPG' },
  { value: 'png', label: 'PNG' },
  { value: 'webp', label: 'WebP' },
] as const;

export default function ConvertImage() {
  const [format, setFormat] = useState<ImageFormat>('webp');
  const [quality, setQuality] = useState(90);
  const [background, setBackground] = useState('#ffffff');
  const info = IMAGE_FORMATS[format];

  const process: ImageProcessor = async (file) => {
    const out = await renderImage(file, { format, quality: quality / 100, background });
    return { name: replaceExtension(file.name, info.extension), blob: out.blob, width: out.width, height: out.height };
  };

  return (
    <ImageBatchTool
      tool={tool}
      actionLabel={`Convert to ${info.label}`}
      settingsKey={JSON.stringify({ format, quality, background })}
      process={process}
      settings={
        <>
          <SegmentedControl
            label="Convert to"
            value={format}
            options={FORMAT_OPTIONS}
            onChange={setFormat}
            hint={
              format === 'png'
                ? 'PNG is lossless and keeps transparency, but files are usually larger.'
                : format === 'webp'
                  ? 'WebP gives the best size-to-quality ratio and keeps transparency.'
                  : 'JPG is universally supported. Transparent areas are filled with the background colour.'
            }
          />
          {info.lossy && (
            <RangeField label="Quality" value={quality} min={10} max={100} onChange={setQuality} format={(v) => `${v}%`} />
          )}
          {format === 'jpeg' && (
            <Field label="Background for transparency">
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={background}
                  onChange={(e) => setBackground(e.target.value)}
                  className="h-9 w-12 cursor-pointer rounded-lg border border-zinc-200 bg-white p-1 dark:border-ink-700 dark:bg-ink-850"
                  aria-label="Background colour"
                />
                <span className="font-mono text-sm text-zinc-600 uppercase dark:text-zinc-400">{background}</span>
              </div>
            </Field>
          )}
        </>
      }
    />
  );
}
