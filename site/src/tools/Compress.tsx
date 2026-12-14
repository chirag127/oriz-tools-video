import { Button, Input, NativeSelect, NativeSelectOption } from '@chirag127/oriz-shell';
import { useEffect, useState } from 'react';
import { DropZone } from '../components/DropZone.tsx';
import { Field, FileInfo } from '../components/Field.tsx';
import { JobOutput } from '../components/JobOutput.tsx';
import { ToolPage } from '../components/ToolPage.tsx';
import { useJob } from '../components/useJob.ts';
import { COMPRESS_PRESETS, compressArgs } from '../lib/ffmpeg-args.ts';
import { formatBytes, outputName } from '../lib/format.ts';
import { probeDuration } from '../lib/probe.ts';
import { getTool } from '../registry.ts';

export default function Compress() {
  const meta = getTool('compress');
  const [file, setFile] = useState<File | null>(null);
  const [duration, setDuration] = useState<number | null>(null);
  const [mode, setMode] = useState<'quality' | 'size'>('quality');
  const [crf, setCrf] = useState(28);
  const [maxHeight, setMaxHeight] = useState(0);
  const [targetMb, setTargetMb] = useState(25);
  const [localError, setLocalError] = useState('');
  const job = useJob();

  useEffect(() => {
    setDuration(null);
    if (file) probeDuration(file).then(setDuration, () => setDuration(null));
  }, [file]);

  if (!meta) return null;
  const start = () => {
    if (!file) return;
    setLocalError('');
    if (mode === 'size' && !duration) {
      setLocalError('The video length is unknown, so a target size cannot be used. Use a quality level instead.');
      return;
    }
    const outName = outputName(file.name, '-compressed', 'mp4');
    void job.run(file, inName => ({
      args: compressArgs(inName, outName, {
        mode,
        crf,
        maxHeight,
        audioKbps: 128,
        targetBytes: Math.round(targetMb * 1024 * 1024),
        durationSec: duration ?? undefined,
      }),
      outName,
      mime: 'video/mp4',
    }));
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
            hint="MP4, MOV, MKV, WebM, AVI and more"
            onFile={f => {
              job.reset();
              setFile(f);
            }}
          />
          <Field label="Mode" htmlFor="mode">
            <NativeSelect id="mode" value={mode} onChange={e => setMode(e.target.value as 'quality' | 'size')}>
              <NativeSelectOption value="quality">Quality level</NativeSelectOption>
              <NativeSelectOption value="size">Target size in MB</NativeSelectOption>
            </NativeSelect>
          </Field>
          {mode === 'quality' ? (
            <Field label="Quality" htmlFor="crf">
              <NativeSelect id="crf" value={crf} onChange={e => setCrf(Number(e.target.value))}>
                {COMPRESS_PRESETS.map(p => (
                  <NativeSelectOption key={p.id} value={p.crf}>
                    {p.label}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </Field>
          ) : (
            <Field label="Target size (MB)" htmlFor="mb" hint={duration ? undefined : 'Reading the video length...'}>
              <Input
                id="mb"
                type="number"
                min={1}
                value={targetMb}
                onChange={e => setTargetMb(Number(e.target.value))}
              />
            </Field>
          )}
          <Field label="Maximum height" htmlFor="height">
            <NativeSelect id="height" value={maxHeight} onChange={e => setMaxHeight(Number(e.target.value))}>
              <NativeSelectOption value={0}>Keep original</NativeSelectOption>
              <NativeSelectOption value={1080}>1080p</NativeSelectOption>
              <NativeSelectOption value={720}>720p</NativeSelectOption>
              <NativeSelectOption value={480}>480p</NativeSelectOption>
              <NativeSelectOption value={360}>360p</NativeSelectOption>
            </NativeSelect>
          </Field>
          {localError && (
            <p role="alert" className="text-sm text-destructive">
              {localError}
            </p>
          )}
          <Button type="button" disabled={!file || busy} onClick={start}>
            Compress
          </Button>
        </div>
      }
      output={<JobOutput state={job.state} originalBytes={file?.size} kind="video" onCancel={job.cancel} />}
    />
  );
}
