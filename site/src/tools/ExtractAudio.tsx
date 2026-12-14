import { Button, NativeSelect, NativeSelectOption } from '@chirag127/oriz-shell';
import { useState } from 'react';
import { DropZone } from '../components/DropZone.tsx';
import { Field, FileInfo } from '../components/Field.tsx';
import { JobOutput } from '../components/JobOutput.tsx';
import { ToolPage } from '../components/ToolPage.tsx';
import { useJob } from '../components/useJob.ts';
import { AUDIO_FORMATS, audioFormat, extractAudioArgs } from '../lib/ffmpeg-args.ts';
import { formatBytes, outputName } from '../lib/format.ts';
import { getTool } from '../registry.ts';

export default function ExtractAudio() {
  const meta = getTool('extract-audio');
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<string>('mp3');
  const [kbps, setKbps] = useState(192);
  const job = useJob();
  if (!meta) return null;
  const f = audioFormat(format);
  const go = () => {
    if (!file) return;
    const outName = outputName(file.name, '', f.ext);
    void job.run(file, inName => ({ args: extractAudioArgs(inName, outName, format, kbps), outName, mime: f.mime }));
  };
  const busy = job.state.status === 'loading' || job.state.status === 'running';
  return (
    <ToolPage
      meta={meta}
      input={
        <div className="space-y-4">
          {file ? <FileInfo file={file} extra={`(${formatBytes(file.size)})`} /> : null}
          <DropZone
            accept="video/*,audio/*"
            label="Drop a video here"
            onFile={x => {
              job.reset();
              setFile(x);
            }}
          />
          <Field label="Format" htmlFor="afmt">
            <NativeSelect id="afmt" value={format} onChange={e => setFormat(e.target.value)}>
              {AUDIO_FORMATS.map(a => (
                <NativeSelectOption key={a.id} value={a.id}>
                  {a.label}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </Field>
          {f.lossy && (
            <Field label="Bitrate" htmlFor="kbps">
              <NativeSelect id="kbps" value={kbps} onChange={e => setKbps(Number(e.target.value))}>
                {[96, 128, 192, 256, 320].map(k => (
                  <NativeSelectOption key={k} value={k}>
                    {k} kbps
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </Field>
          )}
          <Button type="button" disabled={!file || busy} onClick={go}>
            Extract audio
          </Button>
        </div>
      }
      output={<JobOutput state={job.state} originalBytes={file?.size} kind="audio" onCancel={job.cancel} />}
    />
  );
}
