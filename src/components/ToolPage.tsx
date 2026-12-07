import { ChevronRight, ShieldCheck } from 'lucide-react';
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
    <div className="mx-auto w-full max-w-6xl px-4 pt-8 pb-20 sm:px-6 sm:pt-12 lg:px-8">
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-1.5 text-sm text-zinc-500 dark:text-zinc-400">
        <Link to="/" className="hover:text-zinc-900 dark:hover:text-zinc-100">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <Link to={`/#${tool.category}-tools`} className="hover:text-zinc-900 dark:hover:text-zinc-100">
          {CATEGORY_LABELS[tool.category]}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="text-zinc-900 dark:text-zinc-100" aria-current="page">
          {tool.name}
        </span>
      </nav>

      <header className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ring-1 ring-inset ${tool.accent}`}>
            <Icon className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 sm:text-3xl dark:text-white">{tool.name}</h1>
            <p className="mt-1.5 max-w-2xl text-[15px] leading-7 text-zinc-600 dark:text-zinc-400">{tool.description}</p>
          </div>
        </div>
        <div className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 ring-1 ring-emerald-600/15 ring-inset dark:bg-emerald-500/10 dark:text-emerald-400">
          <ShieldCheck className="h-3.5 w-3.5" />
          Processed on your device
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
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="min-w-0 space-y-6">{main}</div>
      <aside className="card space-y-6 p-5 lg:sticky lg:top-24">{sidebar}</aside>
    </div>
  );
}
