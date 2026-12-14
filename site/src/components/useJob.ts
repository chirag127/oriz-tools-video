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

  const revoke = () => {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = null;
  };
  useEffect(() => revoke, []);

  const run = useCallback(async (file: File, build: JobBuilder) => {
    revoke();
    setState({ status: 'loading' });
    try {
      const result = await runJob(file, build, progress => setState({ status: 'running', progress }));
      const url = URL.createObjectURL(result.blob);
      urlRef.current = url;
      setState({ status: 'done', result, url });
    } catch (e) {
      setState({ status: 'error', message: e instanceof Error ? e.message : String(e) });
    }
  }, []);

  const cancel = useCallback(() => {
    cancelFfmpeg();
    setState({ status: 'idle' });
  }, []);

  const reset = useCallback(() => {
    revoke();
    setState({ status: 'idle' });
  }, []);

  return { state, run, cancel, reset };
}
