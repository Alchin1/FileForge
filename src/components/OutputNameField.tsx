import { useId } from 'react';

interface OutputNameFieldProps {
  value: string;
  onChange: (value: string) => void;
  extension?: string;
}

export function OutputNameField({ value, onChange, extension = 'pdf' }: OutputNameFieldProps) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="label">
        File name
      </label>
      <div className="relative">
        <input id={id} type="text" value={value} onChange={(e) => onChange(e.target.value)} className="input pr-12" spellCheck={false} />
        <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs text-zinc-400">.{extension}</span>
      </div>
    </div>
  );
}
