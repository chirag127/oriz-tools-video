import { describe, expect, it } from 'vitest';
import {
  audioFormat,
  compressArgs,
  convertArgs,
  convertFormat,
  extractAudioArgs,
  gifArgs,
  targetVideoBitrateKbps,
  trimArgs,
  validateGif,
  validateRange,
} from './ffmpeg-args.ts';

describe('compress', () => {
  it('uses crf in quality mode and caps height', () => {
    const a = compressArgs('in.mp4', 'out.mp4', { mode: 'quality', crf: 28, maxHeight: 720, audioKbps: 128 });
    expect(a).toContain('-crf');
    expect(a[a.indexOf('-crf') + 1]).toBe('28');
    expect(a.join(' ')).toContain("scale=-2:'min(ih,720)'");
    expect(a.at(-1)).toBe('out.mp4');
  });
  it('computes a bitrate from target size', () => {
    // 10 MB over 100 s is about 800 kbps total.
    const kbps = targetVideoBitrateKbps(10_000_000, 100, 128);
    expect(kbps).toBeGreaterThan(600);
    expect(kbps).toBeLessThan(700);
  });
  it('never goes below 100 kbps', () => {
    expect(targetVideoBitrateKbps(1000, 1000, 128)).toBe(100);
  });
  it('size mode needs duration', () => {
    expect(() =>
      compressArgs('i', 'o', { mode: 'size', crf: 28, maxHeight: 0, audioKbps: 128, targetBytes: 1e6 }),
    ).toThrow();
  });
  it('size mode sets -b:v', () => {
    const a = compressArgs('i', 'o.mp4', {
      mode: 'size',
      crf: 28,
      maxHeight: 0,
      audioKbps: 128,
      targetBytes: 10_000_000,
      durationSec: 100,
    });
    expect(a).toContain('-b:v');
    expect(a).not.toContain('-crf');
  });
});

describe('trim', () => {
  it('validates the range', () => {
    expect(validateRange(null, 5)).toMatch(/start/);
    expect(validateRange(5, null)).toMatch(/end/);
    expect(validateRange(10, 5)).toMatch(/after the start/);
    expect(validateRange(100, 200, 50)).toMatch(/after the end of the video/);
    expect(validateRange(1, 5)).toBeNull();
  });
  it('fast mode copies streams', () => {
    const a = trimArgs('i.mp4', 'o.mp4', { startSec: 5, endSec: 12.5, mode: 'fast' });
    expect(a).toEqual([
      '-ss',
      '5',
      '-i',
      'i.mp4',
      '-t',
      '7.5',
      '-c',
      'copy',
      '-avoid_negative_ts',
      'make_zero',
      'o.mp4',
    ]);
  });
  it('exact mode re-encodes', () => {
    const a = trimArgs('i.mp4', 'o.mp4', { startSec: 0, endSec: 3, mode: 'exact' });
    expect(a).toContain('libx264');
    expect(a).not.toContain('copy');
  });
  it('rejects a bad range', () => {
    expect(() => trimArgs('i', 'o', { startSec: 5, endSec: 5, mode: 'fast' })).toThrow();
  });
});

describe('convert', () => {
  it('picks codecs per format', () => {
    expect(convertArgs('i', 'o.webm', 'webm')).toContain('libvpx-vp9');
    expect(convertArgs('i', 'o.avi', 'avi')).toContain('mpeg4');
    expect(convertArgs('i', 'o.mp4', 'mp4')).toContain('+faststart');
    expect(convertArgs('i', 'o.mkv', 'mkv')).toContain('libx264');
  });
  it('rejects an unknown format', () => {
    expect(() => convertFormat('xyz')).toThrow(/Unknown format/);
  });
});

describe('gif', () => {
  const ok = { startSec: 0, durationSec: 5, fps: 12, width: 480 };
  it('validates limits', () => {
    expect(validateGif(ok)).toBeNull();
    expect(validateGif({ ...ok, durationSec: 31 })).toMatch(/at most 30/);
    expect(validateGif({ ...ok, fps: 2 })).toMatch(/Frames/);
    expect(validateGif({ ...ok, width: 50 })).toMatch(/Width/);
    expect(validateGif({ ...ok, startSec: -1 })).toMatch(/start/);
  });
  it('builds a palette filter', () => {
    const a = gifArgs('i.mp4', 'o.gif', ok);
    expect(a.join(' ')).toContain('palettegen');
    expect(a).toContain('fps=12,scale=480:-1:flags=lanczos,split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse');
    expect(a.at(-1)).toBe('o.gif');
  });
  it('throws on invalid options', () => {
    expect(() => gifArgs('i', 'o', { ...ok, width: 5000 })).toThrow();
  });
});

describe('extract audio', () => {
  it('maps formats to codecs', () => {
    expect(extractAudioArgs('i', 'o.mp3', 'mp3', 192)).toEqual([
      '-i',
      'i',
      '-vn',
      '-c:a',
      'libmp3lame',
      '-b:a',
      '192k',
      'o.mp3',
    ]);
    expect(extractAudioArgs('i', 'o.wav', 'wav', 192)).toContain('pcm_s16le');
    expect(extractAudioArgs('i', 'o.flac', 'flac', 192)).toContain('flac');
    expect(extractAudioArgs('i', 'o.m4a', 'm4a', 128)).toContain('aac');
    expect(extractAudioArgs('i', 'o.ogg', 'ogg', 128)).toContain('libopus');
  });
  it('rejects an unknown format', () => {
    expect(() => audioFormat('mid')).toThrow();
  });
});
