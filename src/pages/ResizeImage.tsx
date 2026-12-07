import { useState } from 'react';
import { NumberField, RangeField, SegmentedControl, Switch } from '../components/controls';
import { ImageBatchTool, type ImageProcessor } from '../components/ImageBatchTool';
import { withSuffix } from '../lib/filename';
import { computeResize, detectImageFormat, IMAGE_FORMATS, renderImage, type ImageFormat, type ResizeOptions } from '../lib/image';
import { getTool } from '../tools';

const tool = getTool('resize-image');

type Mode = 'pixels' | 'percent';
type OutputFormat = 'original' | ImageFormat;

const MODE_OPTIONS = [
  { value: 'pixels', label: 'By pixels' },
  { value: 'percent', label: 'By percent' },
] as const;

const FORMAT_OPTIONS = [
  { value: 'original', label: 'Keep' },
  { value: 'jpeg', label: 'JPG' },
  { value: 'png', label: 'PNG' },
  { value: 'webp', label: 'WebP' },
] as const;

export default function ResizeImage() {
  const [mode, setMode] = useState<Mode>('pixels');
  const [width, setWidth] = useState<number | ''>(1280);
  const [height, setHeight] = useState<number | ''>('');
  const [percent, setPercent] = useState(50);
  const [keepAspect, setKeepAspect] = useState(true);
  const [allowUpscale, setAllowUpscale] = useState(false);
  const [format, setFormat] = useState<OutputFormat>('original');
  const [quality, setQuality] = useState(90);

  const options: ResizeOptions =
    mode === 'percent'
      ? { mode, percent, allowUpscale }
      : { mode, width: width || undefined, height: height || undefined, keepAspect, allowUpscale };

  const process: ImageProcessor = async (file) => {
    const target: ImageFormat = format === 'original' ? (detectImageFormat(file) ?? 'png') : format;
    const out = await renderImage(file, {
      format: target,
      quality: quality / 100,
      size: (dims) => computeResize(dims, options),
    });
    return {
      name: withSuffix(file.name, `${out.width}x${out.height}`, IMAGE_FORMATS[target].extension),
      blob: out.blob,
      width: out.width,
      height: out.height,
    };
  };

  const invalid = mode === 'pixels' && !width && !height;
  const lossy = format === 'original' || IMAGE_FORMATS[format].lossy;

  return (
    <ImageBatchTool
      tool={tool}
      actionLabel="Resize"
      blockedReason={invalid ? 'Enter a width, a height, or both.' : undefined}
      settingsKey={JSON.stringify({ options, format, quality })}
      process={process}
      settings={
        <>
          <SegmentedControl label="Resize" value={mode} options={MODE_OPTIONS} onChange={setMode} />
          {mode === 'pixels' ? (
            <>
              <div className="grid grid-cols-2 gap-3">
                <NumberField label="Width" value={width} onChange={setWidth} suffix="px" placeholder="Auto" />
                <NumberField label="Height" value={height} onChange={setHeight} suffix="px" placeholder="Auto" />
              </div>
              <Switch
                label="Keep aspect ratio"
                description={
                  keepAspect ? 'Images fit inside the size you enter without distortion.' : 'Images are stretched to the exact size.'
                }
                checked={keepAspect}
                onChange={setKeepAspect}
              />
            </>
          ) : (
            <RangeField label="Scale" value={percent} min={5} max={400} step={5} onChange={setPercent} format={(v) => `${v}%`} />
          )}
          <Switch
            label="Allow enlarging"
            description="Upscaling small images can make them look blurry."
            checked={allowUpscale}
            onChange={setAllowUpscale}
          />
          <SegmentedControl label="Output format" value={format} options={FORMAT_OPTIONS} onChange={setFormat} />
          {lossy && (
            <RangeField
              label="Quality"
              value={quality}
              min={10}
              max={100}
              onChange={setQuality}
              format={(v) => `${v}%`}
              hint={format === 'original' ? 'Applies to JPG and WebP files.' : undefined}
            />
          )}
        </>
      }
    />
  );
}
