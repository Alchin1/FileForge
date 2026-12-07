import { HardDrive, Layers, Lock, WifiOff } from 'lucide-react';
import { ToolCard } from '../components/ToolCard';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { CATEGORY_LABELS, TOOLS, type ToolCategory } from '../tools';

const PRINCIPLES = [
  {
    icon: Lock,
    title: 'Nothing is uploaded',
    text: 'Files are processed by your browser. They are never sent to a server, stored or logged.',
  },
  {
    icon: Layers,
    title: 'Built for batches',
    text: 'Process many files at once, compare sizes before and after, and download everything as one ZIP.',
  },
  {
    icon: WifiOff,
    title: 'Works offline',
    text: 'Once the page has loaded, every tool keeps working without a connection.',
  },
  {
    icon: HardDrive,
    title: 'Free and open source',
    text: 'No accounts, watermarks or limits. The code is MIT licensed and public on GitHub.',
  },
];

const SECTIONS: { category: ToolCategory; blurb: string }[] = [
  { category: 'image', blurb: 'JPG, PNG and WebP' },
  { category: 'pdf', blurb: 'Standard PDF documents' },
];

export default function Home() {
  useDocumentTitle();
  return (
    <>
      <section className="border-b border-line">
        <div className="mx-auto max-w-6xl px-4 pt-12 pb-10 sm:px-6 sm:pt-16 sm:pb-12 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr] lg:items-end">
            <div>
              <h1 className="font-display text-4xl font-semibold tracking-[-0.015em] text-ink sm:text-5xl">
                Your files. Your control.
              </h1>
              <p className="mt-4 max-w-xl text-base leading-7 text-muted sm:text-lg sm:leading-8">
                Convert, compress, resize and crop images. Merge, split and reorder PDFs. Every tool runs in your browser,
                so your files never leave your device.
              </p>
            </div>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm text-muted lg:justify-self-end">
              {['No uploads', 'No sign-up', 'Batch processing', 'Free and open source'].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="tools" className="mx-auto max-w-6xl scroll-mt-20 space-y-10 px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        {SECTIONS.map(({ category, blurb }) => (
          <div key={category} id={`${category}-tools`} className="scroll-mt-24">
            <div className="mb-4 flex items-baseline justify-between gap-4 border-b border-line pb-3">
              <h2 className="font-display text-xl font-semibold text-ink">{CATEGORY_LABELS[category]}</h2>
              <p className="text-sm text-faint">{blurb}</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {TOOLS.filter((t) => t.category === category).map((tool) => (
                <ToolCard key={tool.slug} tool={tool} />
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className="border-t border-line bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <h2 className="font-display text-xl font-semibold text-ink">Why FileForge</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
            Most online converters upload your documents to someone else’s server. FileForge does the work on your own
            device.
          </p>
          <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {PRINCIPLES.map(({ icon: Icon, title, text }) => (
              <div key={title}>
                <Icon className="h-5 w-5 text-accent" aria-hidden="true" />
                <h3 className="mt-3 text-sm font-semibold text-ink">{title}</h3>
                <p className="mt-1.5 text-sm leading-6 text-muted">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
