import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { REPO_URL } from '../lib/constants';
import { CATEGORY_LABELS, TOOLS, type ToolCategory } from '../tools';
import { GitHubIcon } from './GitHubIcon';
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
    `rounded-lg px-3 py-2 text-sm transition-colors ${isActive ? 'font-medium text-ink' : 'text-muted hover:text-ink'}`;

  const toolsActive = openMenu === 'tools' || location.pathname.startsWith('/tools');

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="rounded-lg" aria-label="FileForge home">
          <Logo />
        </Link>

        <nav className="hidden items-center gap-0.5 md:flex" aria-label="Main">
          <div className="relative" ref={toolsRef}>
            <button
              type="button"
              className={`inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm transition-colors ${
                toolsActive ? 'font-medium text-ink' : 'text-muted hover:text-ink'
              }`}
              aria-expanded={openMenu === 'tools'}
              aria-haspopup="true"
              onClick={() => toggle('tools')}
            >
              Tools
              <ChevronDown className={`h-4 w-4 transition-transform ${openMenu === 'tools' ? 'rotate-180' : ''}`} />
            </button>
            {openMenu === 'tools' && (
              <div className="absolute top-full left-0 mt-2 grid w-[520px] grid-cols-2 gap-x-4 gap-y-1 rounded-xl border border-line bg-surface p-4 shadow-lg shadow-black/5 animate-fade-in">
                {CATEGORIES.map((category) => (
                  <div key={category}>
                    <p className="mb-1.5 px-2 text-xs font-medium text-faint">{CATEGORY_LABELS[category]}</p>
                    <ul>
                      {TOOLS.filter((t) => t.category === category).map((tool) => {
                        const Icon = tool.icon;
                        return (
                          <li key={tool.slug}>
                            <Link to={tool.path} className="flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-subtle">
                              <span className="icon-tile h-8 w-8">
                                <Icon className="h-4 w-4" />
                              </span>
                              <span>
                                <span className="block text-sm font-medium text-ink">{tool.name}</span>
                                <span className="block text-xs text-muted">{tool.tagline}</span>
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
            className="hidden h-9 w-9 items-center justify-center rounded-lg text-muted transition-colors hover:bg-subtle hover:text-ink sm:inline-flex"
            aria-label="FileForge on GitHub"
          >
            <GitHubIcon />
          </a>
          <ThemeToggle />
          <button
            type="button"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-ink hover:bg-subtle md:hidden"
            aria-label={openMenu === 'mobile' ? 'Close menu' : 'Open menu'}
            aria-expanded={openMenu === 'mobile'}
            onClick={() => toggle('mobile')}
          >
            {openMenu === 'mobile' ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {openMenu === 'mobile' && (
        <nav className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-line bg-canvas px-4 pt-3 pb-5 md:hidden" aria-label="Mobile">
          {CATEGORIES.map((category) => (
            <div key={category} className="mb-3">
              <p className="mb-1 px-2 text-xs font-medium text-faint">{CATEGORY_LABELS[category]}</p>
              <ul className="grid grid-cols-2 gap-0.5">
                {TOOLS.filter((t) => t.category === category).map((tool) => {
                  const Icon = tool.icon;
                  return (
                    <li key={tool.slug}>
                      <Link to={tool.path} className="flex items-center gap-2 rounded-lg px-2 py-2.5 text-sm text-ink hover:bg-subtle">
                        <Icon className="h-4 w-4 text-accent" />
                        {tool.name}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
          <div className="flex gap-1 border-t border-line pt-3">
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
