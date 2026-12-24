async page => {
  const fixture = await page.context().newPage();
  try {
    await fixture.route('**/*', route => route.request().url().startsWith('http://127.0.0.1:46330/') ? route.continue() : route.abort());
    await fixture.route('**/src/lib/ffmpeg.ts*', route => route.fulfill({ contentType: 'text/javascript', body: `
      window.jobFixture = { jobs: [], cancels: 0, urls: 0 };
      const create = URL.createObjectURL.bind(URL);
      URL.createObjectURL = blob => { window.jobFixture.urls++; return create(blob); };
      export function cancelFfmpeg() { window.jobFixture.cancels++; }
      export function runJob(file, build, progress, signal) {
        const deferred = Promise.withResolvers();
        window.jobFixture.jobs.push({ ...deferred, progress, signal });
        return deferred.promise;
      }
    ` }));
    await fixture.goto('http://127.0.0.1:46330/tools/video/convert/');
    const input = fixture.locator('input[type=file]');
    const upload = () => input.setInputFiles({ name: 'synthetic.mp4', mimeType: 'video/mp4', buffer: Buffer.from('fixture') });
    const resolve = index => fixture.evaluate(index => {
      const job = window.jobFixture.jobs[index];
      job.progress(0.5);
      job.resolve({ blob: new Blob(['fixture'], { type: 'video/mp4' }), name: 'synthetic-converted.mp4', mime: 'video/mp4' });
    }, index);
    await upload();
    await fixture.getByRole('button', { name: 'Convert', exact: true }).click();
    await fixture.getByRole('button', { name: 'Cancel', exact: true }).click();
    await resolve(0);
    await fixture.getByText('The result will appear here.', { exact: true }).waitFor();
    if (await fixture.getByRole('link', { name: 'Download', exact: true }).count()) throw new Error('cancelled job published download');
    await fixture.getByRole('button', { name: 'Convert', exact: true }).click();
    await upload();
    await fixture.getByRole('button', { name: 'Convert', exact: true }).click();
    await resolve(1);
    await fixture.getByRole('button', { name: 'Cancel', exact: true }).waitFor();
    if (await fixture.getByRole('link', { name: 'Download', exact: true }).count()) throw new Error('reset job replaced fresh job');
    await resolve(2);
    await fixture.getByRole('link', { name: 'Download', exact: true }).waitFor();
    const state = await fixture.evaluate(() => ({ cancels: window.jobFixture.cancels, urls: window.jobFixture.urls, aborted: window.jobFixture.jobs.slice(0, 2).map(job => job.signal?.aborted) }));
    if (state.cancels !== 2 || state.urls !== 1 || !state.aborted.every(Boolean)) throw new Error(JSON.stringify(state));
    return 'PASS: cancelled and reset jobs cannot publish progress/results; fresh job downloads; cancelled signals aborted';
  } finally { await fixture.close(); }
}
