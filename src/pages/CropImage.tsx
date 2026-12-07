import { useState } from 'react';
import { RangeField, SegmentedControl } from '../components/controls';
import { CropEditor } from '../components/CropEditor';
import { ImageBatchTool, type ImageProcessor } from '../components/ImageBatchTool';
import { centeredAspectCrop, fractionalAspect, FULL_CROP, resolveCrop, type FracRect } from '../lib/crop';
import { withSuffix } from '../lib/filename';
import { detectImageFormat, IMAGE_FORMATS, renderImage, type Dimensions, type ImageFormat } from '../lib/image';
import { getTool } from '../tools';

const tool = getTool('crop-image');

const ASPECTS = {
  free: null,
  '1:1': 1,
  '4:3': 4 / 3,
  '3:2': 3 / 2,
  '16:9': 16 / 9,
  '9:16': 9 / 16,
} as const;

type AspectKey = keyof typeof ASPECTS;

const ASPECT_OPTIONS = (Object.keys(ASPECTS) as AspectKey[]).map((key) => ({
  value: key,
  label: key === 'free' ? 'Free' : key,
}));

type OutputFormat = 'original' | ImageFormat;

const FORMAT_OPTIONS = [
  { value: 'original', label: 'Keep' },
  { value: 'jpeg', label: 'JPG' },
  { value: 'png', label: 'PNG' },
  { value: 'webp', label: 'WebP' },
] as const;

export default function CropImage() {
  const [rect, setRect] = useState<FracRect>(FULL_CROP);
  const [aspectKey, setAspectKey] = useState<AspectKey>('free');
  const [size, setSize] = useState<Dimensions | null>(null);
  const [format, setFormat] = useState<OutputFormat>('original');
  const [quality, setQuality] = useState(92);

  const aspect = ASPECTS[aspectKey];
  const fracAspect = aspect && size ? fractionalAspect(aspect, size.width, size.height) : null;
  const output = size ? resolveCrop(rect, size.width, size.height, aspect) : null;

  const changeAspect = (key: AspectKey) => {
    setAspectKey(key);
    if (size) setRect(centeredAspectCrop(ASPECTS[key], size.width, size.height));
  };

  const onImageSize = (next: Dimensions) => {
    setSize(next);
    if (aspect) setRect(centeredAspectCrop(aspect, next.width, next.height));
  };

  const process: ImageProcessor = async (file) => {
    const target: ImageFormat = format === 'original' ? (detectImageFormat(file) ?? 'png') : format;
    const out = await renderImage(file, {
      format: target,
      quality: quality / 100,
      crop: (dims) => resolveCrop(rect, dims.width, dims.height, aspect),
    });
    return {
      name: withSuffix(file.name, 'cropped', IMAGE_FORMATS[target].extension),
      blob: out.blob,
      width: out.width,
      height: out.height,
    };
  };

  const lossy = format === 'original' || IMAGE_FORMATS[format].lossy;

  return (
    <ImageBatchTool
      tool={tool}
      actionLabel="Crop"
      settingsKey={JSON.stringify({ rect, aspectKey, format, quality })}
      process={process}
      renderWorkspace={(active) =>
        active && (
          <div className="space-y-2">
            <CropEditor
              key={active.id}
              image={active.file}
              rect={rect}
              onChange={setRect}
              fracAspect={fracAspect}
              onImageSize={onImageSize}
            />
            <p className="text-center text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
              {output ? `Selection: ${output.width} × ${output.height}px of ${size?.width} × ${size?.height}px` : 'Loading image…'}
              {' · '}The same crop area is applied to every image in the batch.
            </p>
          </div>
        )
      }
      settings={
        <>
          <SegmentedControl label="Aspect ratio" value={aspectKey} options={ASPECT_OPTIONS} onChange={changeAspect} />
          <button
            type="button"
            className="btn-secondary w-full"
            onClick={() => setRect(size ? centeredAspectCrop(aspect, size.width, size.height) : FULL_CROP)}
          >
            Reset selection
          </button>
          <SegmentedControl label="Output format" value={format} options={FORMAT_OPTIONS} onChange={setFormat} />
          {lossy && <RangeField label="Quality" value={quality} min={10} max={100} onChange={setQuality} format={(v) => `${v}%`} />}
        </>
      }
    />
  );
}
