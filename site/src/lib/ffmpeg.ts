import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile, toBlobURL } from '@ffmpeg/util';
import { safeExt } from './format.ts';
import type { FfmpegJob } from './ffmpeg-args.ts';

// The ffmpeg core (about 30 MB) is too big to ship with the site, so it loads from jsDelivr.
export const CORE_VERSION = '0.12.10';
const CORE_BASE = `https://cdn.jsdelivr.net/npm/@ffmpeg/core@${CORE_VERSION}/dist/esm`;

let instance: FFmpeg | null = null;
let loading: Promise<FFmpeg> | null = null;

export async function getFfmpeg(): Promise<FFmpeg> {
  if (instance?.loaded) return instance;
  if (loading) return loading;
  const ff = new FFmpeg();
  instance = ff;
  const checkCurrent = () => {
    if (instance !== ff) throw new DOMException('Job cancelled.', 'AbortError');
  };
  const pending = (async () => {
    const coreURL = await toBlobURL(`${CORE_BASE}/ffmpeg-core.js`, 'text/javascript');
    checkCurrent();
    const wasmURL = await toBlobURL(`${CORE_BASE}/ffmpeg-core.wasm`, 'application/wasm');
    checkCurrent();
    await ff.load({ coreURL, wasmURL });
    checkCurrent();
    return ff;
  })();
  loading = pending;
  try {
    return await pending;
  } catch (error) {
    if (instance === ff) {
      instance = null;
      ff.terminate();
    }
    throw error;
  } finally {
    if (loading === pending) loading = null;
  }
}

/** Stop the running job. The next job loads a fresh ffmpeg. */
export function cancelFfmpeg(): void {
  const ff = instance;
  instance = null;
  loading = null;
  ff?.terminate();
}

export interface RunResult {
  blob: Blob;
  name: string;
  mime: string;
}

/** Build the ffmpeg job for the written input file name. */
export type JobBuilder = (inName: string) => FfmpegJob;

export async function runJob(file: File, build: JobBuilder, onProgress: (ratio: number) => void, signal?: AbortSignal): Promise<RunResult> {
  signal?.throwIfAborted();
  const ff = await getFfmpeg();
  signal?.throwIfAborted();
  const inName = `input.${safeExt(file.name)}`;
  const job = build(inName);
  const handler = ({ progress }: { progress: number }) => {
    if (!signal?.aborted && Number.isFinite(progress)) onProgress(Math.min(1, Math.max(0, progress)));
  };
  ff.on('progress', handler);
  try {
    const input = await fetchFile(file);
    signal?.throwIfAborted();
    await ff.writeFile(inName, input);
    signal?.throwIfAborted();
    const code = await ff.exec(job.args);
    signal?.throwIfAborted();
    if (code !== 0) throw new Error('ffmpeg could not process this file. The format may not be supported.');
    const data = await ff.readFile(job.outName);
    signal?.throwIfAborted();
    if (typeof data === 'string') throw new Error('ffmpeg returned text instead of a file.');
    return { blob: new Blob([data as BlobPart], { type: job.mime }), name: job.outName, mime: job.mime };
  } finally {
    ff.off('progress', handler);
    await ff.deleteFile(inName).catch(() => undefined);
    await ff.deleteFile(job.outName).catch(() => undefined);
  }
}
