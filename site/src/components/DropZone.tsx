import { UploadIcon } from 'lucide-react';
import { useRef, useState } from 'react';

interface Props {
  accept: string;
  label: string;
  hint?: string;
  onFile: (file: File) => void;
}

export function DropZone({ accept, label, hint, onFile }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        const f = e.dataTransfer.files[0];
        if (f) onFile(f);
      }}
      className={`flex min-w-0 flex-col items-center gap-3 rounded-lg border-2 border-dashed px-4 py-6 text-center transition-colors motion-reduce:transition-none sm:p-8 ${over ? 'border-ring bg-muted' : 'border-border'}`}
    >
      <UploadIcon className="size-8 text-muted-foreground" aria-hidden="true" />
      <p className="font-medium">{label}</p>
      {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="min-h-11 max-w-full rounded-md border bg-background px-4 py-2 text-sm font-medium hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        Choose a file
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="sr-only"
        tabIndex={-1}
        aria-label={label}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onFile(f);
          e.target.value = '';
        }}
      />
    </div>
  );
}
