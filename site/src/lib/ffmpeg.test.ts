import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mock } from 'vitest';
import type * as FfmpegModule from './ffmpeg.ts';

interface FakeEngine {
  loaded: boolean;
  resolveLoad: () => void;
  load: Mock;
  terminate: Mock;
  exec: Mock;
}
const fake = vi.hoisted(() => ({ engines: [] as FakeEngine[], blobs: [] as Array<() => void> }));
vi.mock('@ffmpeg/ffmpeg', () => ({
  FFmpeg: class {
    loaded = false;
    resolveLoad!: () => void;
    // The site's ES2023 type target does not include Promise.withResolvers.
    load = vi.fn(() => new Promise<void>(resolve => {
      this.resolveLoad = () => { this.loaded = true; resolve(); };
    }));
    terminate = vi.fn(() => { this.loaded = false; });
    on = vi.fn();
    off = vi.fn();
    writeFile = vi.fn(async () => {});
    exec = vi.fn(async () => 0);
    readFile = vi.fn(async () => new Uint8Array([1]));
    deleteFile = vi.fn(async () => {});
    constructor() { fake.engines.push(this); }
  },
}));
vi.mock('@ffmpeg/util', () => ({
  // Keep these controllable promises compatible with the site's ES2023 target.
  toBlobURL: vi.fn(() => new Promise<string>(resolve => {
    fake.blobs.push(() => resolve('blob:synthetic'));
  })),
  fetchFile: vi.fn(async () => new Uint8Array([1])),
}));
let cancelFfmpeg: typeof FfmpegModule.cancelFfmpeg;
let getFfmpeg: typeof FfmpegModule.getFfmpeg;
let runJob: typeof FfmpegModule.runJob;

async function urls() {
  fake.blobs.shift()?.();
  await Promise.resolve();
  fake.blobs.shift()?.();
  await Promise.resolve();
}
beforeEach(async () => {
  vi.resetModules();
  fake.engines.length = 0;
  fake.blobs.length = 0;
  // Each test exercises a fresh singleton loading boundary after resetModules.
  ({ cancelFfmpeg, getFfmpeg, runJob } = await import('./ffmpeg.ts'));
});
afterEach(() => cancelFfmpeg());

describe('engine cancellation', () => {
  it('does not start a worker after cancellation during core URL loading', async () => {
    const result = getFfmpeg().catch(e => e);
    const engine = fake.engines[0];
    cancelFfmpeg();
    await urls();
    // Settle even a regressed loader so this fixture cannot leak pending work.
    engine.resolveLoad?.();
    const outcome = await result;
    expect(engine.load).not.toHaveBeenCalled();
    expect(outcome).toBeInstanceOf(Error);
  });

  it('terminates an engine loading and prevents the cancelled job from executing', async () => {
    const result = runJob(new File(['x'], 'video.mp4'), () => ({ args: [], outName: 'out.mp4', mime: 'video/mp4' }), vi.fn()).catch(e => e);
    await urls();
    const engine = fake.engines[0];
    expect(engine.load).toHaveBeenCalledOnce();
    cancelFfmpeg();
    engine.resolveLoad();
    const outcome = await result;
    expect(engine.terminate).toHaveBeenCalledOnce();
    expect(outcome).toBeInstanceOf(Error);
    expect(engine.exec).not.toHaveBeenCalled();
  });

  it('keeps the fresh load when an older cancelled load settles', async () => {
    const old = getFfmpeg().catch(e => e);
    await urls();
    const first = fake.engines[0];
    cancelFfmpeg();
    const fresh = getFfmpeg();
    await urls();
    first.resolveLoad();
    await old;
    const reused = getFfmpeg();
    fake.engines[1]?.resolveLoad();
    const freshEngine = await fresh;
    const reusedEngine = await reused;
    expect(fake.engines).toHaveLength(2);
    expect(freshEngine).toBe(fake.engines[1]);
    expect(reusedEngine).toBe(fake.engines[1]);
  });
});
