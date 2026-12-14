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
  loading = (async () => {
    const ff = new FFmpeg();
    await ff.load({
      coreURL: await toBlobURL(`${CORE_BASE}/ffmpeg-core.js`, 'text/javascript'),
      wasmURL: await toBlobURL(`${CORE_BASE}/ffmpeg-core.wasm`, 'application/wasm'),
    });
    instance = ff;
    return ff;
  })();
  try {
    return await loading;
  } finally {
    loading = null;
  }
}

/** Stop the running job. The next job loads a fresh ffmpeg. */
export function cancelFfmpeg(): void {
  instance?.terminate();
  instance = null;
}

export interface RunResult {
  blob: Blob;
  name: string;
  mime: string;
}

/** Build the ffmpeg job for the written input file name. */
export type JobBuilder = (inName: string) => FfmpegJob;

export async function runJob(file: File, build: JobBuilder, onProgress: (ratio: number) => void): Promise<RunResult> {
  const ff = await getFfmpeg();
  const inName = `input.${safeExt(file.name)}`;
  const job = build(inName);
  const handler = ({ progress }: { progress: number }) => {
    if (Number.isFinite(progress)) onProgress(Math.min(1, Math.max(0, progress)));
  };
  ff.on('progress', handler);
  try {
    await ff.writeFile(inName, await fetchFile(file));
    const code = await ff.exec(job.args);
    if (code !== 0) throw new Error('ffmpeg could not process this file. The format may not be supported.');
    const data = await ff.readFile(job.outName);
    if (typeof data === 'string') throw new Error('ffmpeg returned text instead of a file.');
    return { blob: new Blob([data as BlobPart], { type: job.mime }), name: job.outName, mime: job.mime };
  } finally {
    ff.off('progress', handler);
    await ff.deleteFile(inName).catch(() => undefined);
    await ff.deleteFile(job.outName).catch(() => undefined);
  }
}
