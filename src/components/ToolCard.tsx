import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { ToolDefinition } from '../tools';

export function ToolCard({ tool }: { tool: ToolDefinition }) {
  const Icon = tool.icon;
  return (
    <Link
      to={tool.path}
      className="group flex h-full flex-col rounded-xl border border-line bg-surface p-4 transition-colors duration-150 hover:border-accent/50 hover:bg-subtle/60"
    >
      <div className="flex items-center gap-3">
        <span className="icon-tile h-9 w-9">
          <Icon className="h-[18px] w-[18px]" />
        </span>
        <h3 className="text-[15px] font-semibold text-ink">{tool.name}</h3>
        <ArrowRight className="ml-auto h-4 w-4 text-faint transition-all group-hover:translate-x-0.5 group-hover:text-accent" />
      </div>
      <p className="mt-3 text-sm leading-6 text-muted">{tool.description}</p>
    </Link>
  );
}
