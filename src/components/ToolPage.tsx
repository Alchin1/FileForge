import { ChevronRight, Lock } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { CATEGORY_LABELS, type ToolDefinition } from '../tools';

interface ToolPageProps {
  tool: ToolDefinition;
  children: ReactNode;
}

/** Shared page chrome for every tool: breadcrumb, title, description and privacy note. */
export function ToolPage({ tool, children }: ToolPageProps) {
  useDocumentTitle(tool.name);
  const Icon = tool.icon;
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-6 pb-16 sm:px-6 sm:pt-8 lg:px-8">
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-1.5 text-sm text-muted">
        <Link to="/" className="hover:text-ink">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-faint" aria-hidden="true" />
        <Link to={`/#${tool.category}-tools`} className="hover:text-ink">
          {CATEGORY_LABELS[tool.category]}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-faint" aria-hidden="true" />
        <span className="text-ink" aria-current="page">
          {tool.name}
        </span>
      </nav>

      <header className="mb-8 flex items-start gap-4 border-b border-line pb-6">
        <span className="icon-tile h-11 w-11">
          <Icon className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-semibold tracking-[-0.01em] text-ink sm:text-3xl">{tool.name}</h1>
          <p className="mt-1.5 max-w-2xl text-[15px] leading-7 text-muted">{tool.description}</p>
          <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-faint">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            Processed on your device. Files are never uploaded.
          </p>
        </div>
      </header>

      {children}
    </div>
  );
}

interface WorkspaceProps {
  main: ReactNode;
  sidebar: ReactNode;
}

/** Two-column tool layout: files on the left, settings on the right (stacked on mobile). */
export function Workspace({ main, sidebar }: WorkspaceProps) {
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="min-w-0 space-y-5">{main}</div>
      <aside className="card space-y-6 p-5 lg:sticky lg:top-24">{sidebar}</aside>
    </div>
  );
}
