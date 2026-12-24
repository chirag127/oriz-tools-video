import { Button, Progress } from '@chirag127/oriz-shell';
import { DownloadIcon } from 'lucide-react';
import { formatBytes } from '../lib/format.ts';
import type { JobState } from './useJob.ts';

interface Props {
  state: JobState;
  originalBytes?: number;
  kind: 'video' | 'audio' | 'image';
  onCancel: () => void;
}

export function JobOutput({ state, originalBytes, kind, onCancel }: Props) {
  if (state.status === 'idle') return <p className="text-sm text-muted-foreground">The result will appear here.</p>;
  if (state.status === 'loading')
    return (
      <div className="space-y-3" role="status">
        <p className="text-sm">Loading the video engine. This is a one time download of about 30 MB.</p>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    );
  if (state.status === 'running') {
    const pct = Math.round(state.progress * 100);
    return (
      <div className="space-y-3" role="status">
        <p className="text-sm tabular-nums">Working: {pct}%</p>
        <Progress value={pct} aria-label="Progress" />
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    );
  }
  if (state.status === 'error')
    return (
      <p
        role="alert"
        className="rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm leading-relaxed text-destructive [overflow-wrap:anywhere]"
      >
        {state.message}
      </p>
    );
  const { result, url } = state;
  return (
    <div className="space-y-3">
      {kind === 'video' && <video src={url} controls className="max-h-80 w-full rounded-md bg-black" />}
      {kind === 'audio' && <audio src={url} controls className="w-full min-w-0 max-w-full" />}
      {kind === 'image' && <img src={url} alt="Result" className="h-auto max-h-80 max-w-full rounded-md border object-contain" />}
      <p className="text-sm leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">
        {result.name}: {formatBytes(result.blob.size)}
        {originalBytes ? ` (was ${formatBytes(originalBytes)})` : ''}
      </p>
      <Button asChild>
        <a href={url} download={result.name}>
          <DownloadIcon aria-hidden="true" /> Download
        </a>
      </Button>
    </div>
  );
}
