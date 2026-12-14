import { Button, NativeSelect, NativeSelectOption } from '@chirag127/oriz-shell';
import { useState } from 'react';
import { DropZone } from '../components/DropZone.tsx';
import { Field, FileInfo } from '../components/Field.tsx';
import { JobOutput } from '../components/JobOutput.tsx';
import { ToolPage } from '../components/ToolPage.tsx';
import { useJob } from '../components/useJob.ts';
import { CONVERT_FORMATS, convertArgs, convertFormat } from '../lib/ffmpeg-args.ts';
import { formatBytes, outputName } from '../lib/format.ts';
import { getTool } from '../registry.ts';

export default function Convert() {
  const meta = getTool('convert');
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<string>('mp4');
  const job = useJob();
  if (!meta) return null;
  const go = () => {
    if (!file) return;
    const f = convertFormat(format);
    const outName = outputName(file.name, '-converted', f.ext);
    void job.run(file, inName => ({ args: convertArgs(inName, outName, format), outName, mime: f.mime }));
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
          <Field label="Convert to" htmlFor="fmt">
            <NativeSelect id="fmt" value={format} onChange={e => setFormat(e.target.value)}>
              {CONVERT_FORMATS.map(f => (
                <NativeSelectOption key={f.id} value={f.id}>
                  {f.label}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </Field>
          <Button type="button" disabled={!file || busy} onClick={go}>
            Convert
          </Button>
        </div>
      }
      output={<JobOutput state={job.state} originalBytes={file?.size} kind="video" onCancel={job.cancel} />}
    />
  );
}
