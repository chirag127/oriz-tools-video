import { useCallback, useEffect, useRef, useState } from 'react';
import { cancelFfmpeg, runJob } from '../lib/ffmpeg.ts';
import type { JobBuilder, RunResult } from '../lib/ffmpeg.ts';

export type JobState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'running'; progress: number }
  | { status: 'done'; result: RunResult; url: string }
  | { status: 'error'; message: string };

/** Runs one ffmpeg job at a time and owns the result object URL. */
export function useJob() {
  const [state, setState] = useState<JobState>({ status: 'idle' });
  const urlRef = useRef<string | null>(null);
  const activeRef = useRef<AbortController | null>(null);

  const revoke = () => {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = null;
  };
  const invalidate = () => {
    if (activeRef.current) {
      activeRef.current.abort();
      activeRef.current = null;
      cancelFfmpeg();
    }
    revoke();
  };
  useEffect(() => invalidate, []);

  const run = useCallback(async (file: File, build: JobBuilder) => {
    invalidate();
    const active = new AbortController();
    activeRef.current = active;
    setState({ status: 'loading' });
    try {
      const result = await runJob(file, build, progress => {
        if (activeRef.current === active) setState({ status: 'running', progress });
      }, active.signal);
      if (activeRef.current !== active) return;
      const url = URL.createObjectURL(result.blob);
      urlRef.current = url;
      setState({ status: 'done', result, url });
    } catch (e) {
      if (activeRef.current === active) {
        setState({ status: 'error', message: e instanceof Error ? e.message : String(e) });
      }
    } finally {
      if (activeRef.current === active) activeRef.current = null;
    }
  }, []);

  const cancel = useCallback(() => {
    invalidate();
    setState({ status: 'idle' });
  }, []);

  const reset = useCallback(() => {
    invalidate();
    setState({ status: 'idle' });
  }, []);

  return { state, run, cancel, reset };
}
