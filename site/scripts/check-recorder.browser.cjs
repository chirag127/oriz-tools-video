async page => {
  await page.route('**/*', route => route.request().url().startsWith('http://127.0.0.1:46330/') ? route.continue() : route.abort());
  await page.addInitScript(() => {
    const stopped = [0, 0];
    window.captureFixture = { stopped, mode: 'constructor', recorders: [] };
    const tracks = stopped.map((_, i) => ({ stop() { stopped[i]++; }, addEventListener() {} }));
    const stream = { getTracks: () => tracks, getVideoTracks: () => [tracks[0]] };
    Object.defineProperty(navigator.mediaDevices, 'getDisplayMedia', { value: async () => stream });
    window.MediaRecorder = class {
      static isTypeSupported() { return true; }
      state = 'inactive';
      constructor() {
        if (window.captureFixture.mode === 'constructor') throw new Error('synthetic construction failure');
        window.captureFixture.recorders.push(this);
      }
      start() {
        if (window.captureFixture.mode === 'start') throw new Error('synthetic start failure');
        this.state = 'recording';
      }
      stop() { this.state = 'inactive'; this.onstop?.(); }
    };
  });
  const failures = [];
  for (const mode of ['constructor', 'start', 'success']) {
    await page.goto('http://127.0.0.1:46330/tools/video/screen-recorder/');
    await page.evaluate(mode => { window.captureFixture.mode = mode; }, mode);
    await page.getByRole('button', { name: 'Start recording', exact: true }).click();
    if (mode === 'success') {
      await page.getByRole('button', { name: /^Stop/ }).click();
      await page.getByRole('link', { name: 'Download', exact: true }).waitFor();
    } else {
      await page.getByRole('alert').filter({ hasText: `synthetic ${mode === 'constructor' ? 'construction' : mode} failure` }).waitFor();
      if (await page.getByRole('button', { name: /^Stop/ }).count()) failures.push(`${mode}: recording stayed active`);
    }
    const stopped = await page.evaluate(() => window.captureFixture.stopped);
    if (!stopped.every(count => count === 1)) failures.push(`${mode}: track stops=${stopped}`);
  }
  if (failures.length) throw new Error(failures.join('\n'));
  return 'PASS: constructor/start failures stop every acquired track; successful capture stops and offers download';
}
