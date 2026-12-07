interface LogoMarkProps {
  className?: string;
}

/** The FileForge mark: a cream document with a folded corner and an emerald "F", on deep forest green. */
export function LogoMark({ className = 'h-8 w-8' }: LogoMarkProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#142D26" />
      <path d="M20 13h16.5L47 23.5V48a3 3 0 0 1-3 3H20a3 3 0 0 1-3-3V16a3 3 0 0 1 3-3Z" fill="#F5F3EE" />
      <path d="M36.5 13v7.5a3 3 0 0 0 3 3H47" fill="#E4E7E1" />
      <path d="M24 28h15v4H28v4h8.5v4H28v6h-4V28Z" fill="#287D57" />
    </svg>
  );
}

interface LogoProps {
  className?: string;
  /** Text colour classes for the wordmark, e.g. on the dark footer. */
  textClassName?: string;
  /** Extra classes for the mark, e.g. an outline when it sits on a forest-green background. */
  markClassName?: string;
}

export function Logo({ className = '', textClassName = 'text-ink', markClassName = 'dark:ring-1 dark:ring-line' }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark className={`h-8 w-8 rounded-[9px] ${markClassName}`} />
      <span className={`font-display text-[19px] font-semibold tracking-[-0.01em] ${textClassName}`}>FileForge</span>
    </span>
  );
}
