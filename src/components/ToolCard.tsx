import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { ToolDefinition } from '../tools';

export function ToolCard({ tool }: { tool: ToolDefinition }) {
  const Icon = tool.icon;
  return (
    <Link
      to={tool.path}
      className="group card relative flex h-full flex-col p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-lg hover:shadow-zinc-900/5 dark:hover:border-ink-700 dark:hover:bg-ink-850 dark:hover:shadow-black/30"
    >
      <div className="flex items-start justify-between">
        <span className={`flex h-11 w-11 items-center justify-center rounded-xl ring-1 ring-inset ${tool.accent}`}>
          <Icon className="h-5 w-5" />
        </span>
        <ArrowUpRight className="h-4 w-4 text-zinc-300 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-zinc-600 dark:text-zinc-600 dark:group-hover:text-zinc-300" />
      </div>
      <h3 className="mt-5 text-base font-semibold text-zinc-900 dark:text-zinc-50">{tool.name}</h3>
      <p className="mt-1.5 text-sm leading-6 text-zinc-500 dark:text-zinc-400">{tool.description}</p>
    </Link>
  );
}
