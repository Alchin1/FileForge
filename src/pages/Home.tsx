import { ArrowRight, Gauge, Layers, Lock, ShieldCheck, Sparkles, WifiOff } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ToolCard } from '../components/ToolCard';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { CATEGORY_LABELS, TOOLS, type ToolCategory } from '../tools';

const FEATURES = [
  {
    icon: Lock,
    title: 'Private by design',
    text: 'Files are processed with your browser’s own engine. Nothing is uploaded, stored or logged — ever.',
  },
  {
    icon: Gauge,
    title: 'Instant results',
    text: 'No upload or download queues. Work happens on your device, so even large batches finish quickly.',
  },
  {
    icon: Layers,
    title: 'Built for batches',
    text: 'Drop dozens of files at once, compare sizes before and after, and grab everything as a single ZIP.',
  },
  {
    icon: WifiOff,
    title: 'Works offline',
    text: 'Once the page has loaded, every tool keeps working even if your connection drops.',
  },
];

const SECTIONS: { category: ToolCategory; blurb: string }[] = [
  { category: 'image', blurb: 'Convert, compress, resize and crop JPG, PNG and WebP images.' },
  { category: 'pdf', blurb: 'Merge, split and reorder PDFs, or turn images into a PDF.' },
];

export default function Home() {
  useDocumentTitle();
  return (
    <>
      <section className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-40 -z-10 mx-auto h-[520px] max-w-5xl bg-[radial-gradient(ellipse_at_center,rgba(99,102,241,0.18),transparent_65%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(99,102,241,0.22),transparent_65%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgba(120,120,140,0.07)_1px,transparent_1px),linear-gradient(to_bottom,rgba(120,120,140,0.07)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_70%)] bg-[size:48px_48px]"
        />
        <div className="mx-auto max-w-6xl px-4 pt-20 pb-16 text-center sm:px-6 sm:pt-28 sm:pb-24 lg:px-8">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white/70 px-3.5 py-1.5 text-xs font-medium text-zinc-600 shadow-sm backdrop-blur animate-fade-in dark:border-ink-700 dark:bg-ink-900/70 dark:text-zinc-300">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
            100% in-browser · zero uploads
          </div>
          <h1 className="mx-auto mt-7 max-w-3xl text-4xl font-semibold tracking-tight text-balance text-zinc-900 animate-fade-in sm:text-6xl dark:text-white">
            Every file tool you need.{' '}
            <span className="bg-gradient-to-r from-brand-600 via-violet-500 to-fuchsia-500 bg-clip-text text-transparent dark:from-brand-400 dark:via-violet-400 dark:to-fuchsia-400">
              None of the uploads.
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-pretty text-zinc-600 animate-fade-in dark:text-zinc-400">
            FileForge converts, compresses, resizes and crops images, and merges, splits and reorders PDFs — right on your
            device. Free, fast and private by default.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 animate-fade-in sm:flex-row">
            <a href="#tools" className="btn-primary px-6 py-3">
              Explore the tools
              <ArrowRight className="h-4 w-4" />
            </a>
            <Link to="/about" className="btn-secondary px-6 py-3">
              How it works
            </Link>
          </div>
          <dl className="mx-auto mt-16 grid max-w-3xl grid-cols-3 gap-4 border-t border-zinc-200/70 pt-8 dark:border-ink-800">
            {[
              ['8', 'Pro tools'],
              ['0', 'Files uploaded'],
              ['$0', 'Forever free'],
            ].map(([value, label]) => (
              <div key={label}>
                <dt className="sr-only">{label}</dt>
                <dd className="text-2xl font-semibold tracking-tight text-zinc-900 tabular-nums sm:text-3xl dark:text-white">{value}</dd>
                <dd className="mt-1 text-xs text-zinc-500 sm:text-sm dark:text-zinc-400">{label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="tools" className="mx-auto max-w-6xl scroll-mt-20 space-y-16 px-4 pb-24 sm:px-6 lg:px-8">
        {SECTIONS.map(({ category, blurb }) => (
          <div key={category} id={`${category}-tools`} className="scroll-mt-24">
            <div className="mb-6 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-white">{CATEGORY_LABELS[category]}</h2>
                <p className="mt-1 text-zinc-500 dark:text-zinc-400">{blurb}</p>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {TOOLS.filter((t) => t.category === category).map((tool) => (
                <ToolCard key={tool.slug} tool={tool} />
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className="border-y border-zinc-200/70 bg-zinc-50/60 dark:border-ink-800 dark:bg-ink-900/40">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-white">Why FileForge?</h2>
            <p className="mt-3 text-zinc-500 dark:text-zinc-400">
              Most online converters upload your documents to someone else’s server. FileForge never does.
            </p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <div key={title} className="card p-6">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-500/15 ring-inset dark:bg-brand-500/10 dark:text-brand-400">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-semibold text-zinc-900 dark:text-zinc-50">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-zinc-500 dark:text-zinc-400">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-zinc-900 px-6 py-14 text-center sm:px-12 dark:bg-ink-850 dark:ring-1 dark:ring-ink-700">
          <div aria-hidden="true" className="absolute -top-24 left-1/2 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-brand-500/30 blur-3xl" />
          <Sparkles className="relative mx-auto h-6 w-6 text-brand-300" />
          <h2 className="relative mt-4 text-2xl font-semibold tracking-tight text-white sm:text-3xl">Ready when you are</h2>
          <p className="relative mx-auto mt-3 max-w-xl text-zinc-400">
            No sign-up, no watermarks, no limits. Pick a tool and drop your files.
          </p>
          <div className="relative mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/tools/compress-image" className="btn bg-white text-zinc-900 hover:bg-zinc-100">
              Compress images
            </Link>
            <Link to="/tools/merge-pdf" className="btn border border-white/15 text-white hover:bg-white/10">
              Merge PDFs
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
