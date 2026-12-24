import { Button, Input } from '@chirag127/oriz-shell';
import { useState } from 'react';
import { DropZone } from '../components/DropZone.tsx';
import { Field, FileInfo } from '../components/Field.tsx';
import { JobOutput } from '../components/JobOutput.tsx';
import { ToolPage } from '../components/ToolPage.tsx';
import { useJob } from '../components/useJob.ts';
import { GIF_LIMITS, gifArgs, validateGif } from '../lib/ffmpeg-args.ts';
import { formatBytes, outputName, parseTime } from '../lib/format.ts';
import { getTool } from '../registry.ts';

export default function ToGif() {
  const meta = getTool('to-gif');
  const [file, setFile] = useState<File | null>(null);
  const [start, setStart] = useState('0:00');
  const [length, setLength] = useState(5);
  const [fps, setFps] = useState(12);
  const [width, setWidth] = useState(480);
  const [error, setError] = useState('');
  const job = useJob();
  if (!meta) return null;
  const go = () => {
    if (!file) return;
    const s = parseTime(start);
    if (s === null) {
      setError('The start time is not a valid time.');
      return;
    }
    const opts = { startSec: s, durationSec: length, fps, width };
    const err = validateGif(opts);
    setError(err ?? '');
    if (err) return;
    const outName = outputName(file.name, '', 'gif');
    void job.run(file, inName => ({ args: gifArgs(inName, outName, opts), outName, mime: 'image/gif' }));
  };
  const busy = job.state.status === 'loading' || job.state.status === 'running';
  return (
    <ToolPage
      meta={meta}
      input={
        <div className="space-y-4">
          {file ? <FileInfo file={file} extra={`(${formatBytes(file.size)})`} /> : null}
          <DropZone
            accept="video/*"
            label="Drop a video here"
            onFile={f => {
              job.reset();
              setFile(f);
            }}
          />
          <div className="grid min-w-0 gap-3 sm:grid-cols-2">
            <Field label="Start" htmlFor="gstart">
              <Input id="gstart" value={start} onChange={e => setStart(e.target.value)} />
            </Field>
            <Field label={`Length (s, max ${GIF_LIMITS.maxDuration})`} htmlFor="glen">
              <Input
                id="glen"
                type="number"
                min={1}
                max={GIF_LIMITS.maxDuration}
                value={length}
                onChange={e => setLength(Number(e.target.value))}
              />
            </Field>
            <Field label="Frames per second" htmlFor="gfps">
              <Input
                id="gfps"
                type="number"
                min={GIF_LIMITS.minFps}
                max={GIF_LIMITS.maxFps}
                value={fps}
                onChange={e => setFps(Number(e.target.value))}
              />
            </Field>
            <Field label="Width (px)" htmlFor="gw">
              <Input
                id="gw"
                type="number"
                min={GIF_LIMITS.minWidth}
                max={GIF_LIMITS.maxWidth}
                value={width}
                onChange={e => setWidth(Number(e.target.value))}
              />
            </Field>
          </div>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <Button type="button" disabled={!file || busy} onClick={go}>
            Make GIF
          </Button>
        </div>
      }
      output={<JobOutput state={job.state} originalBytes={file?.size} kind="image" onCancel={job.cancel} />}
    />
  );
}
