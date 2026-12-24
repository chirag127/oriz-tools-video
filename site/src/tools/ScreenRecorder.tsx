import { Button, NativeSelect, NativeSelectOption } from '@chirag127/oriz-shell';
import { DownloadIcon, SquareIcon, VideoIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Field } from '../components/Field.tsx';
import { ToolPage } from '../components/ToolPage.tsx';
import { formatBytes } from '../lib/format.ts';
import { extForMime, formatElapsed, pickMimeType, recordingName } from '../lib/recorder.ts';
import { getTool } from '../registry.ts';

export default function ScreenRecorder() {
  const meta = getTool('screen-recorder');
  const [fps, setFps] = useState(30);
  const [audio, setAudio] = useState(true);
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{ url: string; name: string; size: number } | null>(null);
  const recRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const urlRef = useRef<string | null>(null);

  useEffect(() => {
    if (!recording) return;
    const t0 = Date.now();
    const id = setInterval(() => setElapsed((Date.now() - t0) / 1000), 500);
    return () => clearInterval(id);
  }, [recording]);
  useEffect(
    () => () => {
      for (const t of streamRef.current?.getTracks() ?? []) t.stop();
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    },
    [],
  );

  if (!meta) return null;
  const supported =
    typeof navigator !== 'undefined' &&
    !!navigator.mediaDevices?.getDisplayMedia &&
    typeof MediaRecorder !== 'undefined';

  const start = async () => {
    setError('');
    let acquired: MediaStream | null = null;
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: fps }, audio });
      acquired = stream;
      streamRef.current = stream;
      const mime = pickMimeType(m => MediaRecorder.isTypeSupported(m));
      if (!mime) throw new Error('This browser cannot record video.');
      const rec = new MediaRecorder(stream, { mimeType: mime });
      const chunks: Blob[] = [];
      rec.ondataavailable = e => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      rec.onstop = () => {
        for (const t of stream.getTracks()) t.stop();
        const blob = new Blob(chunks, { type: mime.split(';')[0] });
        if (urlRef.current) URL.revokeObjectURL(urlRef.current);
        const url = URL.createObjectURL(blob);
        urlRef.current = url;
        setResult({ url, name: recordingName(new Date(), extForMime(mime)), size: blob.size });
        setRecording(false);
      };
      // Stop when the user ends sharing from the browser bar.
      stream.getVideoTracks()[0]?.addEventListener('ended', () => {
        if (rec.state !== 'inactive') rec.stop();
      });
      recRef.current = rec;
      setResult(null);
      setElapsed(0);
      rec.start(1000);
      setRecording(true);
    } catch (e) {
      if (recRef.current) {
        recRef.current.ondataavailable = null;
        recRef.current.onstop = null;
      }
      for (const t of acquired?.getTracks() ?? []) t.stop();
      recRef.current = null;
      streamRef.current = null;
      setRecording(false);
      const denied = e instanceof DOMException && e.name === 'NotAllowedError';
      setError(denied ? 'Screen sharing was cancelled or blocked.' : e instanceof Error ? e.message : String(e));
    }
  };
  const stop = () => {
    if (recRef.current && recRef.current.state !== 'inactive') recRef.current.stop();
  };

  return (
    <ToolPage
      meta={meta}
      input={
        <div className="space-y-4">
          {!supported && (
            <p role="alert" className="text-sm text-destructive">
              This browser cannot record the screen. Use desktop Chrome, Edge or Firefox.
            </p>
          )}
          <Field label="Frame rate" htmlFor="rfps">
            <NativeSelect id="rfps" value={fps} disabled={recording} onChange={e => setFps(Number(e.target.value))}>
              <NativeSelectOption value={15}>15 fps</NativeSelectOption>
              <NativeSelectOption value={30}>30 fps</NativeSelectOption>
              <NativeSelectOption value={60}>60 fps</NativeSelectOption>
            </NativeSelect>
          </Field>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={audio} disabled={recording} onChange={e => setAudio(e.target.checked)} />
            Record screen or tab sound
          </label>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          {recording ? (
            <Button type="button" variant="destructive" onClick={stop}>
              <SquareIcon aria-hidden="true" /> Stop ({formatElapsed(elapsed)})
            </Button>
          ) : (
            <Button type="button" disabled={!supported} onClick={() => void start()}>
              <VideoIcon aria-hidden="true" /> Start recording
            </Button>
          )}
        </div>
      }
      output={
        result ? (
          <div className="space-y-3">
            <video src={result.url} controls className="max-h-80 w-full rounded-md bg-black" />
            <p className="text-sm text-muted-foreground">
              {result.name}: {formatBytes(result.size)}
            </p>
            <Button asChild>
              <a href={result.url} download={result.name}>
                <DownloadIcon aria-hidden="true" /> Download
              </a>
            </Button>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            {recording ? 'Recording...' : 'Your recording will appear here.'}
          </p>
        )
      }
    />
  );
}
