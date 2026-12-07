import { Combine, Crop, FileImage, ListOrdered, RefreshCw, Scaling, Scissors, Shrink, type LucideIcon } from 'lucide-react';

export type ToolCategory = 'image' | 'pdf';

export interface ToolDefinition {
  slug: string;
  path: string;
  name: string;
  tagline: string;
  description: string;
  category: ToolCategory;
  icon: LucideIcon;
}

export const TOOLS: readonly ToolDefinition[] = [
  {
    slug: 'convert-image',
    path: '/tools/convert-image',
    name: 'Convert Image',
    tagline: 'JPG, PNG and WebP',
    description: 'Convert images between JPG, PNG and WebP in bulk, with control over quality and transparency.',
    category: 'image',
    icon: RefreshCw,
  },
  {
    slug: 'compress-image',
    path: '/tools/compress-image',
    name: 'Compress Image',
    tagline: 'Smaller files, same look',
    description: 'Shrink JPG, PNG and WebP files with an adjustable quality slider and instant size comparison.',
    category: 'image',
    icon: Shrink,
  },
  {
    slug: 'resize-image',
    path: '/tools/resize-image',
    name: 'Resize Image',
    tagline: 'Exact pixels or percentage',
    description: 'Resize images to exact dimensions or by percentage, with optional aspect-ratio lock.',
    category: 'image',
    icon: Scaling,
  },
  {
    slug: 'crop-image',
    path: '/tools/crop-image',
    name: 'Crop Image',
    tagline: 'Free-form or fixed ratio',
    description: 'Crop images visually with handy aspect-ratio presets, and apply the same crop to a whole batch.',
    category: 'image',
    icon: Crop,
  },
  {
    slug: 'merge-pdf',
    path: '/tools/merge-pdf',
    name: 'Merge PDF',
    tagline: 'Combine into one file',
    description: 'Combine multiple PDF documents into one file in exactly the order you choose.',
    category: 'pdf',
    icon: Combine,
  },
  {
    slug: 'split-pdf',
    path: '/tools/split-pdf',
    name: 'Split PDF',
    tagline: 'Pages, ranges or chunks',
    description: 'Split a PDF into single pages, custom page ranges or equal chunks, or extract selected pages.',
    category: 'pdf',
    icon: Scissors,
  },
  {
    slug: 'reorder-pdf',
    path: '/tools/reorder-pdf',
    name: 'Reorder PDF',
    tagline: 'Sort, rotate and remove',
    description: 'Rearrange, rotate and delete pages of a PDF with drag and drop, then save a new copy.',
    category: 'pdf',
    icon: ListOrdered,
  },
  {
    slug: 'image-to-pdf',
    path: '/tools/image-to-pdf',
    name: 'Image to PDF',
    tagline: 'Photos into a document',
    description: 'Turn JPG, PNG and WebP images into a single PDF with page size, orientation and margin options.',
    category: 'pdf',
    icon: FileImage,
  },
];

export const CATEGORY_LABELS: Record<ToolCategory, string> = {
  image: 'Image tools',
  pdf: 'PDF tools',
};

export function getTool(slug: string): ToolDefinition {
  const tool = TOOLS.find((t) => t.slug === slug);
  if (!tool) throw new Error(`Unknown tool: ${slug}`);
  return tool;
}
