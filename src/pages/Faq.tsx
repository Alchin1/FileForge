import { ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ContentPage } from '../components/ContentPage';

const FAQS: { q: string; a: string }[] = [
  {
    q: 'Are my files uploaded anywhere?',
    a: 'No. Every tool runs entirely inside your browser using JavaScript and the Canvas API. Your files are never sent to a server — you can even disconnect from the internet after the page loads and everything keeps working.',
  },
  {
    q: 'Is FileForge free?',
    a: 'Yes, completely. There are no accounts, subscriptions, watermarks or usage limits. The project is open source under the MIT license.',
  },
  {
    q: 'Which file formats are supported?',
    a: 'The image tools work with JPG, PNG and WebP. The PDF tools work with standard PDF documents. Password-protected PDFs must be unlocked first.',
  },
  {
    q: 'Is there a file size limit?',
    a: 'There is no fixed limit. Because processing happens on your device, the practical limit depends on your browser and available memory. Very large images (over ~100 megapixels) may fail on phones.',
  },
  {
    q: 'Why is my compressed PNG not much smaller?',
    a: 'PNG is a lossless format, so the quality slider has no effect on it. For large savings choose WebP or JPG as the output format, or limit the image dimensions.',
  },
  {
    q: 'What happens to transparency when converting to JPG?',
    a: 'JPG does not support transparency, so transparent areas are filled with a background colour you can choose (white by default). PNG and WebP keep transparency.',
  },
  {
    q: 'Does compression remove photo metadata?',
    a: 'Yes. Re-encoding an image through the canvas strips EXIF metadata such as camera details and GPS location — a nice privacy bonus. Image orientation is applied before saving, so photos stay upright.',
  },
  {
    q: 'Can I process many files at once?',
    a: 'Yes. All image tools accept batches. When processing finishes you can download files one by one or everything together as a ZIP archive.',
  },
  {
    q: 'Will merging or splitting reduce PDF quality?',
    a: 'No. PDF pages are copied as-is, so text stays selectable and images keep their original quality.',
  },
  {
    q: 'Which browsers are supported?',
    a: 'Recent versions of Chrome, Edge, Firefox and Safari on desktop and mobile. Exporting WebP requires a browser that supports WebP encoding, which all current major browsers do.',
  },
];

export default function Faq() {
  return (
    <ContentPage eyebrow="Help" title="Frequently asked questions" intro="Everything you need to know about how FileForge works.">
      <div className="not-prose divide-y divide-zinc-200/80 rounded-2xl border border-zinc-200/80 dark:divide-ink-700/70 dark:border-ink-700/70">
        {FAQS.map(({ q, a }) => (
          <details key={q} className="group px-5 [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-left font-medium text-zinc-900 dark:text-zinc-100">
              {q}
              <ChevronDown className="h-4 w-4 shrink-0 text-zinc-400 transition-transform group-open:rotate-180" />
            </summary>
            <p className="-mt-1 pb-5 text-[15px]">{a}</p>
          </details>
        ))}
      </div>
      <p className="mt-10">
        Still curious? Read <Link to="/about">how FileForge works</Link> or our <Link to="/privacy">privacy policy</Link>.
      </p>
    </ContentPage>
  );
}
