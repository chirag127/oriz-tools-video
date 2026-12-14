// Pure builders for ffmpeg command lines. No browser APIs here, so they are unit tested in Node.

export interface FfmpegJob {
  args: string[];
  outName: string;
  mime: string;
}

// ---------- Compress ----------

export interface CompressOptions {
  mode: 'quality' | 'size';
  /** x264 CRF, 18 (high quality) to 36 (small). Used in quality mode. */
  crf: number;
  /** Cap the height in pixels. 0 keeps the original size. */
  maxHeight: number;
  audioKbps: number;
  /** Target file size in bytes. Used in size mode. */
  targetBytes?: number;
  /** Video length in seconds. Needed in size mode. */
  durationSec?: number;
}

export const COMPRESS_PRESETS = [
  { id: 'small', label: 'Smallest file', crf: 32 },
  { id: 'balanced', label: 'Balanced', crf: 28 },
  { id: 'high', label: 'High quality', crf: 23 },
] as const;

/** Video bitrate in kbps that fits the target size. Never below 100 kbps. */
export function targetVideoBitrateKbps(targetBytes: number, durationSec: number, audioKbps: number): number {
  if (!(targetBytes > 0) || !(durationSec > 0)) throw new Error('Target size and duration must be positive.');
  const totalKbps = (targetBytes * 8) / 1000 / durationSec;
  // Leave about 3 percent for the container.
  const video = Math.floor(totalKbps * 0.97 - audioKbps);
  return Math.max(100, video);
}

export function compressArgs(inName: string, outName: string, o: CompressOptions): string[] {
  const args = ['-i', inName, '-c:v', 'libx264', '-preset', 'veryfast'];
  if (o.mode === 'size') {
    if (!o.targetBytes || !o.durationSec) throw new Error('Size mode needs a target size and a known video length.');
    const kbps = targetVideoBitrateKbps(o.targetBytes, o.durationSec, o.audioKbps);
    args.push('-b:v', `${kbps}k`, '-maxrate', `${Math.round(kbps * 1.5)}k`, '-bufsize', `${kbps * 2}k`);
  } else {
    args.push('-crf', String(o.crf));
  }
  if (o.maxHeight > 0) args.push('-vf', `scale=-2:'min(ih,${o.maxHeight})'`);
  args.push('-c:a', 'aac', '-b:a', `${o.audioKbps}k`, '-movflags', '+faststart', outName);
  return args;
}

// ---------- Trim ----------

export type TrimMode = 'fast' | 'exact';

export interface TrimOptions {
  startSec: number;
  endSec: number;
  mode: TrimMode;
}

/** Returns an error message, or null when the range is valid. */
export function validateRange(startSec: number | null, endSec: number | null, durationSec?: number): string | null {
  if (startSec === null) return 'The start time is not a valid time.';
  if (endSec === null) return 'The end time is not a valid time.';
  if (startSec < 0) return 'The start time cannot be negative.';
  if (endSec <= startSec) return 'The end time must be after the start time.';
  if (durationSec && startSec >= durationSec) return 'The start time is after the end of the video.';
  return null;
}

export function trimArgs(inName: string, outName: string, o: TrimOptions): string[] {
  const err = validateRange(o.startSec, o.endSec);
  if (err) throw new Error(err);
  const length = round3(o.endSec - o.startSec);
  const head = ['-ss', String(round3(o.startSec)), '-i', inName, '-t', String(length)];
  if (o.mode === 'fast') return [...head, '-c', 'copy', '-avoid_negative_ts', 'make_zero', outName];
  return [...head, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-c:a', 'aac', outName];
}

// ---------- Convert ----------

export const CONVERT_FORMATS = [
  { id: 'mp4', label: 'MP4 (H.264)', ext: 'mp4', mime: 'video/mp4' },
  { id: 'webm', label: 'WebM (VP9)', ext: 'webm', mime: 'video/webm' },
  { id: 'mkv', label: 'MKV (H.264)', ext: 'mkv', mime: 'video/x-matroska' },
  { id: 'mov', label: 'MOV (H.264)', ext: 'mov', mime: 'video/quicktime' },
  { id: 'avi', label: 'AVI (MPEG-4)', ext: 'avi', mime: 'video/x-msvideo' },
] as const;

export type ConvertFormatId = (typeof CONVERT_FORMATS)[number]['id'];

export function convertFormat(id: string) {
  const f = CONVERT_FORMATS.find(x => x.id === id);
  if (!f) throw new Error(`Unknown format: ${id}`);
  return f;
}

export function convertArgs(inName: string, outName: string, formatId: string): string[] {
  const f = convertFormat(formatId);
  const out = [outName];
  switch (f.id) {
    case 'webm':
      return [
        '-i',
        inName,
        '-c:v',
        'libvpx-vp9',
        '-crf',
        '32',
        '-b:v',
        '0',
        '-deadline',
        'realtime',
        '-cpu-used',
        '8',
        '-c:a',
        'libopus',
        ...out,
      ];
    case 'avi':
      return ['-i', inName, '-c:v', 'mpeg4', '-q:v', '4', '-c:a', 'libmp3lame', '-q:a', '3', ...out];
    case 'mp4':
    case 'mov':
      return [
        '-i',
        inName,
        '-c:v',
        'libx264',
        '-preset',
        'veryfast',
        '-crf',
        '21',
        '-c:a',
        'aac',
        '-b:a',
        '160k',
        '-movflags',
        '+faststart',
        ...out,
      ];
    default:
      return [
        '-i',
        inName,
        '-c:v',
        'libx264',
        '-preset',
        'veryfast',
        '-crf',
        '21',
        '-c:a',
        'aac',
        '-b:a',
        '160k',
        ...out,
      ];
  }
}

// ---------- Video to GIF ----------

export interface GifOptions {
  startSec: number;
  durationSec: number;
  fps: number;
  width: number;
}

export const GIF_LIMITS = { maxDuration: 30, minFps: 5, maxFps: 30, minWidth: 120, maxWidth: 800 } as const;

export function validateGif(o: GifOptions): string | null {
  if (!(o.startSec >= 0)) return 'The start time must be zero or more.';
  if (!(o.durationSec > 0)) return 'The length must be more than zero seconds.';
  if (o.durationSec > GIF_LIMITS.maxDuration) return `The length can be at most ${GIF_LIMITS.maxDuration} seconds.`;
  if (!(o.fps >= GIF_LIMITS.minFps && o.fps <= GIF_LIMITS.maxFps))
    return `Frames per second must be between ${GIF_LIMITS.minFps} and ${GIF_LIMITS.maxFps}.`;
  if (!(o.width >= GIF_LIMITS.minWidth && o.width <= GIF_LIMITS.maxWidth))
    return `Width must be between ${GIF_LIMITS.minWidth} and ${GIF_LIMITS.maxWidth} pixels.`;
  return null;
}

export function gifArgs(inName: string, outName: string, o: GifOptions): string[] {
  const err = validateGif(o);
  if (err) throw new Error(err);
  const filter = `fps=${o.fps},scale=${Math.round(o.width)}:-1:flags=lanczos,split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse`;
  return [
    '-ss',
    String(round3(o.startSec)),
    '-t',
    String(round3(o.durationSec)),
    '-i',
    inName,
    '-vf',
    filter,
    '-loop',
    '0',
    outName,
  ];
}

// ---------- Extract audio ----------

export const AUDIO_FORMATS = [
  { id: 'mp3', label: 'MP3', ext: 'mp3', mime: 'audio/mpeg', lossy: true },
  { id: 'm4a', label: 'M4A (AAC)', ext: 'm4a', mime: 'audio/mp4', lossy: true },
  { id: 'ogg', label: 'OGG (Opus)', ext: 'ogg', mime: 'audio/ogg', lossy: true },
  { id: 'wav', label: 'WAV (lossless)', ext: 'wav', mime: 'audio/wav', lossy: false },
  { id: 'flac', label: 'FLAC (lossless)', ext: 'flac', mime: 'audio/flac', lossy: false },
] as const;

export function audioFormat(id: string) {
  const f = AUDIO_FORMATS.find(x => x.id === id);
  if (!f) throw new Error(`Unknown audio format: ${id}`);
  return f;
}

export function extractAudioArgs(inName: string, outName: string, formatId: string, kbps: number): string[] {
  const f = audioFormat(formatId);
  const head = ['-i', inName, '-vn'];
  switch (f.id) {
    case 'mp3':
      return [...head, '-c:a', 'libmp3lame', '-b:a', `${kbps}k`, outName];
    case 'm4a':
      return [...head, '-c:a', 'aac', '-b:a', `${kbps}k`, outName];
    case 'ogg':
      return [...head, '-c:a', 'libopus', '-b:a', `${kbps}k`, outName];
    case 'wav':
      return [...head, '-c:a', 'pcm_s16le', outName];
    default:
      return [...head, '-c:a', 'flac', outName];
  }
}

function round3(n: number): number {
  return Math.round(n * 1000) / 1000;
}
