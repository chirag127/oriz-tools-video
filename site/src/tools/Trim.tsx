import { Button, Input, NativeSelect, NativeSelectOption } from '@chirag127/oriz-shell';
import { useEffect, useRef, useState } from 'react';
import { DropZone } from '../components/DropZone.tsx';
import { Field, FileInfo } from '../components/Field.tsx';
import { JobOutput } from '../components/JobOutput.tsx';
import { ToolPage } from '../components/ToolPage.tsx';
import { useJob } from '../components/useJob.ts';
import { trimArgs, validateRange } from '../lib/ffmpeg-args.ts';
import type { TrimMode } from '../lib/ffmpeg-args.ts';
import { formatTime, outputName, parseTime } from '../lib/format.ts';
import { getTool } from '../registry.ts';

export default function Trim() {
  const meta = getTool('trim');
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState('');
  const [start, setStart] = useState('0:00');
  const [end, setEnd] = useState('0:10');
  const [mode, setMode] = useState<TrimMode>('fast');
  const [error, setError] = useState('');
  const videoRef = useRef<HTMLVideoElement>(null);
  const job = useJob();

  useEffect(() => {
    if (!file) return;
    const u = URL.createObjectURL(file);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);

  if (!meta) return null;
  const go = () => {
    if (!file) return;
    const s = parseTime(start);
    const e = parseTime(end);
    const dur = videoRef.current?.duration;
    const err = validateRange(s, e, dur !== undefined && Number.isFinite(dur) ? dur : undefined);
    setError(err ?? '');
    if (err || s === null || e === null) return;
    const fileExt = file.name.split('.').pop()?.toLowerCase() ?? '';
    const ext = mode === 'fast' && /^[a-z0-9]{1,5}$/.test(fileExt) ? fileExt : 'mp4';
    const outName = outputName(file.name, '-trimmed', ext);
    void job.run(file, inName => ({
      args: trimArgs(inName, outName, { startSec: s, endSec: e, mode }),
      outName,
      mime: mode === 'fast' && file.type ? file.type : 'video/mp4',
    }));
  };
  const useNow = (set: (v: string) => void) => () => set(formatTime(videoRef.current?.currentTime ?? 0));
  const busy = job.state.status === 'loading' || job.state.status === 'running';

  return (
    <ToolPage
      meta={meta}
      input={
        <div className="space-y-4">
          {file ? <FileInfo file={file} /> : null}
          <DropZone
            accept="video/*"
            label="Drop a video here"
            onFile={f => {
              job.reset();
              setFile(f);
            }}
          />
          {url && <video ref={videoRef} src={url} controls className="max-h-64 w-full rounded-md bg-black" />}
          <div className="grid min-w-0 gap-3 sm:grid-cols-2">
            <Field label="Start" htmlFor="start" hint="For example 0:15">
              <Input id="start" value={start} onChange={e => setStart(e.target.value)} inputMode="decimal" />
              <Button type="button" size="sm" variant="outline" onClick={useNow(setStart)}>
                Use play time
              </Button>
            </Field>
            <Field label="End" htmlFor="end" hint="For example 1:02.5">
              <Input id="end" value={end} onChange={e => setEnd(e.target.value)} inputMode="decimal" />
              <Button type="button" size="sm" variant="outline" onClick={useNow(setEnd)}>
                Use play time
              </Button>
            </Field>
          </div>
          <Field label="Mode" htmlFor="trim-mode">
            <NativeSelect id="trim-mode" value={mode} onChange={e => setMode(e.target.value as TrimMode)}>
              <NativeSelectOption value="fast">Fast (no re-encode, cut at key frames)</NativeSelectOption>
              <NativeSelectOption value="exact">Exact (re-encode to MP4)</NativeSelectOption>
            </NativeSelect>
          </Field>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <Button type="button" disabled={!file || busy} onClick={go}>
            Trim
          </Button>
        </div>
      }
      output={<JobOutput state={job.state} originalBytes={file?.size} kind="video" onCancel={job.cancel} />}
    />
  );
}
