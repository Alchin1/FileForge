import { Link } from 'react-router-dom';
import { AUTHOR, COPYRIGHT_YEAR, REPO_URL } from '../lib/constants';
import { CATEGORY_LABELS, TOOLS, type ToolCategory } from '../tools';
import { Logo } from './Logo';

const CATEGORIES: ToolCategory[] = ['image', 'pdf'];

export function Footer() {
  return (
    <footer className="border-t border-zinc-200/70 bg-zinc-50/60 dark:border-ink-800 dark:bg-ink-900/40">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm leading-6 text-zinc-500 dark:text-zinc-400">
              Fast, free file tools that run entirely in your browser. Your files never leave your device.
            </p>
          </div>
          {CATEGORIES.map((category) => (
            <div key={category}>
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{CATEGORY_LABELS[category]}</h3>
              <ul className="mt-4 space-y-2.5">
                {TOOLS.filter((t) => t.category === category).map((tool) => (
                  <li key={tool.slug}>
                    <Link to={tool.path} className="text-sm text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100">
                      {tool.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">FileForge</h3>
            <ul className="mt-4 space-y-2.5">
              {[
                { to: '/about', label: 'About' },
                { to: '/faq', label: 'FAQ' },
                { to: '/privacy', label: 'Privacy Policy' },
              ].map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-sm text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100">
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <a href={REPO_URL} target="_blank" rel="noreferrer" className="text-sm text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100">
                  Source code
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-12 flex flex-col gap-2 border-t border-zinc-200/70 pt-6 text-sm text-zinc-500 sm:flex-row sm:items-center sm:justify-between dark:border-ink-800 dark:text-zinc-400">
          <p>
            © {COPYRIGHT_YEAR} FileForge. Created by {AUTHOR}.
          </p>
          <p className="text-xs">No uploads · No tracking · No accounts</p>
        </div>
      </div>
    </footer>
  );
}
