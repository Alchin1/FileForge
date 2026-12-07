import { useState } from 'react';
import { RangeField, SegmentedControl, Switch } from '../components/controls';
import { ImageBatchTool, type ImageProcessor } from '../components/ImageBatchTool';
import { withSuffix } from '../lib/filename';
import { detectImageFormat, IMAGE_FORMATS, limitLongestSide, renderImage, type ImageFormat } from '../lib/image';
import { getTool } from '../tools';

const tool = getTool('compress-image');

type OutputFormat = 'original' | 'jpeg' | 'webp';

const FORMAT_OPTIONS = [
  { value: 'original', label: 'Keep' },
  { value: 'jpeg', label: 'JPG' },
  { value: 'webp', label: 'WebP' },
] as const;

const SIZE_OPTIONS = [
  { value: '0', label: 'Original' },
  { value: '3840', label: '4K' },
  { value: '1920', label: '1920' },
  { value: '1280', label: '1280' },
] as const;

export default function CompressImage() {
  const [quality, setQuality] = useState(75);
  const [format, setFormat] = useState<OutputFormat>('original');
  const [maxSide, setMaxSide] = useState<string>('0');
  const [keepSmaller, setKeepSmaller] = useState(true);

  const process: ImageProcessor = async (file) => {
    const source = detectImageFormat(file) ?? 'jpeg';
    const target: ImageFormat = format === 'original' ? source : format;
    const limit = Number(maxSide);
    const out = await renderImage(file, {
      format: target,
      quality: quality / 100,
      size: (dims) => limitLongestSide(dims, limit),
    });
    const name = withSuffix(file.name, 'compressed', IMAGE_FORMATS[target].extension);
    if (keepSmaller && out.blob.size >= file.size && target === source && limit === 0) {
      return { name, blob: file, width: out.width, height: out.height, note: 'already optimized — original kept' };
    }
    return { name, blob: out.blob, width: out.width, height: out.height };
  };

  return (
    <ImageBatchTool
      tool={tool}
      actionLabel="Compress"
      settingsKey={JSON.stringify({ quality, format, maxSide, keepSmaller })}
      process={process}
      settings={
        <>
          <RangeField
            label="Quality"
            value={quality}
            min={10}
            max={100}
            onChange={setQuality}
            format={(v) => `${v}%`}
            hint="Lower quality means smaller files. 60–80% is a great balance for photos."
          />
          <SegmentedControl
            label="Output format"
            value={format}
            options={FORMAT_OPTIONS}
            onChange={setFormat}
            hint={
              format === 'original'
                ? 'PNG is lossless — for big savings on PNGs choose WebP.'
                : format === 'webp'
                  ? 'WebP is typically 25–35% smaller than JPG at the same quality.'
                  : 'Transparent areas become white when saving as JPG.'
            }
          />
          <SegmentedControl
            label="Limit longest side (px)"
            value={maxSide}
            options={SIZE_OPTIONS}
            onChange={setMaxSide}
            hint="Downscaling very large photos is the most effective way to save space."
          />
          <Switch
            label="Never make files larger"
            description="Keep the original when compression would not help."
            checked={keepSmaller}
            onChange={setKeepSmaller}
          />
        </>
      }
    />
  );
}
