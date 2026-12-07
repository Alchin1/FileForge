import { useId } from 'react';

interface LogoMarkProps {
  className?: string;
}

/** The FileForge mark: a document with a forge spark (lightning bolt). */
export function LogoMark({ className = 'h-8 w-8' }: LogoMarkProps) {
  const gradientId = useId();
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop stopColor="#818cf8" />
          <stop offset="1" stopColor="#4338ca" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill={`url(#${gradientId})`} />
      <path
        d="M22 16h16l10 10v18a4 4 0 0 1-4 4H22a4 4 0 0 1-4-4V20a4 4 0 0 1 4-4Z"
        fill="#fff"
        fillOpacity=".18"
      />
      <path
        d="M38 16v6a4 4 0 0 0 4 4h6"
        stroke="#fff"
        strokeOpacity=".55"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path d="M34.5 24 26 36.5h7L29.5 46 39 32.5h-7l2.5-8.5Z" fill="#fff" />
    </svg>
  );
}

interface LogoProps {
  className?: string;
}

export function Logo({ className = '' }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark className="h-8 w-8 shadow-sm shadow-brand-600/20 rounded-[10px]" />
      <span className="text-[17px] font-semibold tracking-tight text-zinc-900 dark:text-white">
        File<span className="text-brand-600 dark:text-brand-400">Forge</span>
      </span>
    </span>
  );
}
