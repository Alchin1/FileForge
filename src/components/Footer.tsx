import { Link } from 'react-router-dom';
import { AUTHOR, COPYRIGHT_YEAR, REPO_URL } from '../lib/constants';
import { CATEGORY_LABELS, TOOLS, type ToolCategory } from '../tools';
import { Logo } from './Logo';

const CATEGORIES: ToolCategory[] = ['image', 'pdf'];

const linkClass = 'text-sm text-forest-muted transition-colors hover:text-on-forest';

export function Footer() {
  return (
    <footer className="bg-forest text-on-forest">
      <div className="mx-auto max-w-6xl px-4 pt-12 pb-8 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <Logo textClassName="text-on-forest" markClassName="ring-1 ring-white/15" />
            <p className="mt-4 max-w-xs text-sm leading-6 text-forest-muted">
              Image and PDF tools that run entirely in your browser. Your files never leave your device.
            </p>
          </div>
          {CATEGORIES.map((category) => (
            <div key={category}>
              <h3 className="text-sm font-medium text-on-forest">{CATEGORY_LABELS[category]}</h3>
              <ul className="mt-3 space-y-2">
                {TOOLS.filter((t) => t.category === category).map((tool) => (
                  <li key={tool.slug}>
                    <Link to={tool.path} className={linkClass}>
                      {tool.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <h3 className="text-sm font-medium text-on-forest">FileForge</h3>
            <ul className="mt-3 space-y-2">
              {[
                { to: '/about', label: 'About' },
                { to: '/faq', label: 'FAQ' },
                { to: '/privacy', label: 'Privacy Policy' },
              ].map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <a href={REPO_URL} target="_blank" rel="noreferrer" className={linkClass}>
                  Source code
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-10 flex flex-col gap-2 border-t border-white/10 pt-6 text-sm text-forest-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {COPYRIGHT_YEAR} FileForge. Created by {AUTHOR}.
          </p>
          <p className="text-xs">No uploads · No tracking · No accounts</p>
        </div>
      </div>
    </footer>
  );
}
