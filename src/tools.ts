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
  /** Tailwind classes for the icon tile. Written out in full so Tailwind can detect them. */
  accent: string;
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
    accent: 'bg-sky-50 text-sky-600 ring-sky-500/15 dark:bg-sky-500/10 dark:text-sky-400',
  },
  {
    slug: 'compress-image',
    path: '/tools/compress-image',
    name: 'Compress Image',
    tagline: 'Smaller files, same look',
    description: 'Shrink JPG, PNG and WebP files with an adjustable quality slider and instant size comparison.',
    category: 'image',
    icon: Shrink,
    accent: 'bg-emerald-50 text-emerald-600 ring-emerald-500/15 dark:bg-emerald-500/10 dark:text-emerald-400',
  },
  {
    slug: 'resize-image',
    path: '/tools/resize-image',
    name: 'Resize Image',
    tagline: 'Exact pixels or percentage',
    description: 'Resize images to exact dimensions or by percentage, with optional aspect-ratio lock.',
    category: 'image',
    icon: Scaling,
    accent: 'bg-violet-50 text-violet-600 ring-violet-500/15 dark:bg-violet-500/10 dark:text-violet-400',
  },
  {
    slug: 'crop-image',
    path: '/tools/crop-image',
    name: 'Crop Image',
    tagline: 'Free-form or fixed ratio',
    description: 'Crop images visually with handy aspect-ratio presets, and apply the same crop to a whole batch.',
    category: 'image',
    icon: Crop,
    accent: 'bg-amber-50 text-amber-600 ring-amber-500/15 dark:bg-amber-500/10 dark:text-amber-400',
  },
  {
    slug: 'merge-pdf',
    path: '/tools/merge-pdf',
    name: 'Merge PDF',
    tagline: 'Combine into one file',
    description: 'Combine multiple PDF documents into one file in exactly the order you choose.',
    category: 'pdf',
    icon: Combine,
    accent: 'bg-rose-50 text-rose-600 ring-rose-500/15 dark:bg-rose-500/10 dark:text-rose-400',
  },
  {
    slug: 'split-pdf',
    path: '/tools/split-pdf',
    name: 'Split PDF',
    tagline: 'Pages, ranges or chunks',
    description: 'Split a PDF into single pages, custom page ranges or equal chunks, or extract selected pages.',
    category: 'pdf',
    icon: Scissors,
    accent: 'bg-orange-50 text-orange-600 ring-orange-500/15 dark:bg-orange-500/10 dark:text-orange-400',
  },
  {
    slug: 'reorder-pdf',
    path: '/tools/reorder-pdf',
    name: 'Reorder PDF',
    tagline: 'Sort, rotate and remove',
    description: 'Rearrange, rotate and delete pages of a PDF with drag and drop, then save a new copy.',
    category: 'pdf',
    icon: ListOrdered,
    accent: 'bg-fuchsia-50 text-fuchsia-600 ring-fuchsia-500/15 dark:bg-fuchsia-500/10 dark:text-fuchsia-400',
  },
  {
    slug: 'image-to-pdf',
    path: '/tools/image-to-pdf',
    name: 'Image to PDF',
    tagline: 'Photos into a document',
    description: 'Turn JPG, PNG and WebP images into a single PDF with page size, orientation and margin options.',
    category: 'pdf',
    icon: FileImage,
    accent: 'bg-indigo-50 text-indigo-600 ring-indigo-500/15 dark:bg-indigo-500/10 dark:text-indigo-400',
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
