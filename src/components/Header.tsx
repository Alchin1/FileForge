import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { CATEGORY_LABELS, TOOLS, type ToolCategory } from '../tools';
import { GitHubIcon } from './GitHubIcon';
import { REPO_URL } from '../lib/constants';
import { Logo } from './Logo';
import { ThemeToggle } from './ThemeToggle';

const NAV_LINKS = [
  { to: '/about', label: 'About' },
  { to: '/faq', label: 'FAQ' },
  { to: '/privacy', label: 'Privacy' },
];

const CATEGORIES: ToolCategory[] = ['image', 'pdf'];

type MenuKind = 'tools' | 'mobile';

export function Header() {
  const location = useLocation();
  const here = location.pathname + location.hash;
  // Menus remember where they were opened, so navigating closes them without an effect.
  const [menu, setMenu] = useState<{ kind: MenuKind; at: string } | null>(null);
  const openMenu = menu && menu.at === here ? menu.kind : null;
  const toolsRef = useRef<HTMLDivElement>(null);

  const toggle = (kind: MenuKind) => setMenu(openMenu === kind ? null : { kind, at: here });

  useEffect(() => {
    if (!openMenu) return undefined;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(null);
    const onClick = (e: MouseEvent) => {
      if (openMenu === 'tools' && toolsRef.current && !toolsRef.current.contains(e.target as Node)) setMenu(null);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('mousedown', onClick);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('mousedown', onClick);
    };
  }, [openMenu]);

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isActive ? 'text-zinc-900 dark:text-white' : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/70 bg-white/80 backdrop-blur-xl supports-[backdrop-filter]:bg-white/70 dark:border-ink-800 dark:bg-ink-950/80 dark:supports-[backdrop-filter]:bg-ink-950/70">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="mr-2 rounded-lg" aria-label="FileForge home">
          <Logo />
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          <div className="relative" ref={toolsRef}>
            <button
              type="button"
              className={`inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                openMenu === 'tools' || location.pathname.startsWith('/tools')
                  ? 'text-zinc-900 dark:text-white'
                  : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white'
              }`}
              aria-expanded={openMenu === 'tools'}
              aria-haspopup="true"
              onClick={() => toggle('tools')}
            >
              Tools
              <ChevronDown className={`h-4 w-4 transition-transform ${openMenu === 'tools' ? 'rotate-180' : ''}`} />
            </button>
            {openMenu === 'tools' && (
              <div className="absolute top-full left-0 mt-2 grid w-[560px] grid-cols-2 gap-6 rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xl shadow-zinc-900/5 animate-fade-in dark:border-ink-700 dark:bg-ink-900 dark:shadow-black/40">
                {CATEGORIES.map((category) => (
                  <div key={category}>
                    <p className="mb-2 px-2 text-xs font-medium tracking-wide text-zinc-400 uppercase">{CATEGORY_LABELS[category]}</p>
                    <ul className="space-y-0.5">
                      {TOOLS.filter((t) => t.category === category).map((tool) => {
                        const Icon = tool.icon;
                        return (
                          <li key={tool.slug}>
                            <Link
                              to={tool.path}
                              className="flex items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-zinc-50 dark:hover:bg-ink-800"
                            >
                              <span className={`flex h-8 w-8 items-center justify-center rounded-lg ring-1 ring-inset ${tool.accent}`}>
                                <Icon className="h-4 w-4" />
                              </span>
                              <span>
                                <span className="block text-sm font-medium text-zinc-900 dark:text-zinc-100">{tool.name}</span>
                                <span className="block text-xs text-zinc-500 dark:text-zinc-400">{tool.tagline}</span>
                              </span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>
          {NAV_LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} className={navClass}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1">
          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            className="hidden h-9 w-9 items-center justify-center rounded-xl text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 sm:inline-flex dark:text-zinc-400 dark:hover:bg-ink-800 dark:hover:text-zinc-100"
            aria-label="FileForge on GitHub"
          >
            <GitHubIcon />
          </a>
          <ThemeToggle />
          <button
            type="button"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-zinc-700 hover:bg-zinc-100 md:hidden dark:text-zinc-300 dark:hover:bg-ink-800"
            aria-label={openMenu === 'mobile' ? 'Close menu' : 'Open menu'}
            aria-expanded={openMenu === 'mobile'}
            onClick={() => toggle('mobile')}
          >
            {openMenu === 'mobile' ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {openMenu === 'mobile' && (
        <nav className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-zinc-200/70 px-4 pt-3 pb-6 animate-fade-in md:hidden dark:border-ink-800" aria-label="Mobile">
          {CATEGORIES.map((category) => (
            <div key={category} className="mb-4">
              <p className="mb-1 px-2 text-xs font-medium tracking-wide text-zinc-400 uppercase">{CATEGORY_LABELS[category]}</p>
              <ul className="grid grid-cols-2 gap-1">
                {TOOLS.filter((t) => t.category === category).map((tool) => {
                  const Icon = tool.icon;
                  return (
                    <li key={tool.slug}>
                      <Link to={tool.path} className="flex items-center gap-2 rounded-xl px-2 py-2 text-sm font-medium text-zinc-800 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-ink-800">
                        <Icon className="h-4 w-4 text-zinc-400" />
                        {tool.name}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
          <div className="flex gap-1 border-t border-zinc-200/70 pt-3 dark:border-ink-800">
            {NAV_LINKS.map((link) => (
              <NavLink key={link.to} to={link.to} className={navClass}>
                {link.label}
              </NavLink>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
