/** Human readable file size, for example 1.5 MB. */
export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let value = bytes;
  let i = 0;
  while (value >= 1024 && i < units.length - 1) {
    value /= 1024;
    i++;
  }
  const digits = i === 0 || value >= 100 ? 0 : value >= 10 ? 1 : 2;
  return `${Number(value.toFixed(digits))} ${units[i]}`;
}

/**
 * Parse a time such as "90", "1:30", "01:02:03.5" into seconds.
 * Returns null when the text is not a valid time.
 */
export function parseTime(text: string): number | null {
  const t = text.trim();
  if (!t) return null;
  const parts = t.split(':');
  if (parts.length > 3) return null;
  let total = 0;
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i] as string;
    const isLast = i === parts.length - 1;
    const ok = isLast ? /^\d+(\.\d+)?$/.test(part) : /^\d+$/.test(part);
    if (!ok) return null;
    total = total * 60 + Number(part);
  }
  return total;
}

/** Format seconds as m:ss, h:mm:ss, with one decimal when there is a fraction. */
export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const tenths = Math.round(seconds * 10);
  const whole = Math.floor(tenths / 10);
  const frac = tenths % 10;
  const h = Math.floor(whole / 3600);
  const m = Math.floor((whole % 3600) / 60);
  const s = whole % 60;
  const ss = String(s).padStart(2, '0') + (frac ? `.${frac}` : '');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}

/** A safe lowercase extension for the ffmpeg input file name. */
export function safeExt(fileName: string, fallback = 'mp4'): string {
  const dot = fileName.lastIndexOf('.');
  if (dot < 0) return fallback;
  const ext = fileName.slice(dot + 1).toLowerCase();
  return /^[a-z0-9]{1,5}$/.test(ext) ? ext : fallback;
}

/** Build an output file name: "holiday.mov" + "-compressed" + "mp4" gives "holiday-compressed.mp4". */
export function outputName(fileName: string, suffix: string, ext: string): string {
  const dot = fileName.lastIndexOf('.');
  const base = (dot > 0 ? fileName.slice(0, dot) : fileName).replace(/[\\/:*?"<>|]+/g, '_').trim() || 'video';
  return `${base}${suffix}.${ext}`;
}
