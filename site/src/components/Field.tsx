import type { ReactNode } from 'react';

export function Field({
  label,
  htmlFor,
  children,
  hint,
}: {
  label: string;
  htmlFor: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <div className="min-w-0 space-y-1.5">
      <label htmlFor={htmlFor} className="block text-sm font-medium">
        {label}
      </label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function FileInfo({ file, extra }: { file: File; extra?: string }) {
  return (
    <p className="text-sm leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">
      <span className="font-medium text-foreground">{file.name}</span> {extra}
    </p>
  );
}
