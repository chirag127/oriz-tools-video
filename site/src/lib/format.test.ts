import { describe, expect, it } from 'vitest';
import { formatBytes, formatTime, outputName, parseTime, safeExt } from './format.ts';
import { extForMime, formatElapsed, pickMimeType, recordingName } from './recorder.ts';

describe('format', () => {
  it('formats bytes', () => {
    expect(formatBytes(0)).toBe('0 B');
    expect(formatBytes(1536)).toBe('1.5 KB');
    expect(formatBytes(5 * 1024 * 1024)).toBe('5 MB');
    expect(formatBytes(-1)).toBe('0 B');
  });
  it('parses times', () => {
    expect(parseTime('90')).toBe(90);
    expect(parseTime('1:30')).toBe(90);
    expect(parseTime('1:02:03.5')).toBe(3723.5);
    expect(parseTime('')).toBeNull();
    expect(parseTime('a:b')).toBeNull();
    expect(parseTime('1:2:3:4')).toBeNull();
    expect(parseTime('1.5:20')).toBeNull();
  });
  it('formats times', () => {
    expect(formatTime(90)).toBe('1:30');
    expect(formatTime(3723.5)).toBe('1:02:03.5');
    expect(formatTime(-1)).toBe('0:00');
  });
  it('builds safe names', () => {
    expect(safeExt('clip.MOV')).toBe('mov');
    expect(safeExt('noext')).toBe('mp4');
    expect(safeExt('a.b c')).toBe('mp4');
    expect(outputName('holiday.mov', '-compressed', 'mp4')).toBe('holiday-compressed.mp4');
    expect(outputName('a/b:c.mp4', '', 'gif')).toBe('a_b_c.gif');
  });
});

describe('recorder', () => {
  it('picks the first supported mime type', () => {
    expect(pickMimeType(m => m === 'video/webm')).toBe('video/webm');
    expect(pickMimeType(() => false)).toBeNull();
    expect(pickMimeType(() => true)).toBe('video/webm;codecs=vp9,opus');
  });
  it('maps mime to extension', () => {
    expect(extForMime('video/mp4;codecs=avc1')).toBe('mp4');
    expect(extForMime('video/webm')).toBe('webm');
  });
  it('names recordings', () => {
    expect(recordingName(new Date(2026, 11, 14, 9, 30, 5), 'webm')).toBe('screen-recording-20261214-093005.webm');
  });
  it('formats elapsed time', () => {
    expect(formatElapsed(65)).toBe('01:05');
    expect(formatElapsed(3661)).toBe('1:01:01');
    expect(formatElapsed(-5)).toBe('00:00');
  });
});
