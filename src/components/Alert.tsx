import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import type { ReactNode } from 'react';

type Tone = 'error' | 'info' | 'success';

const STYLES: Record<Tone, string> = {
  error: 'border-red-700/20 bg-red-50 text-red-800 dark:border-red-400/25 dark:bg-red-950/30 dark:text-red-300',
  info: 'border-line bg-subtle text-ink',
  success:
    'border-accent/25 bg-accent-soft text-ink',
};

const ICONS = { error: AlertCircle, info: Info, success: CheckCircle2 } as const;

interface AlertProps {
  tone?: Tone;
  children: ReactNode;
  onDismiss?: () => void;
}

export function Alert({ tone = 'info', children, onDismiss }: AlertProps) {
  const Icon = ICONS[tone];
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-3 rounded-lg border px-4 py-3 text-sm animate-fade-in ${STYLES[tone]}`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="min-w-0 flex-1 leading-6">{children}</div>
      {onDismiss && (
        <button type="button" onClick={onDismiss} className="-m-1 rounded-md p-1 opacity-70 hover:opacity-100" aria-label="Dismiss">
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
