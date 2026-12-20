import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import Hub from '../Hub.tsx';
import { getTool } from '../registry.ts';
import { ToolPage } from './ToolPage.tsx';

// The site must use the shared kit shell: kit header (with search), kit sidebar with the video tools,
// kit link cards and the kit footer (AGPL-3.0-or-later, "Cookies").
function check(html: string) {
  const header = html.match(/<header[^>]*data-oriz-header[^]*?<\/header>/)?.[0] ?? '';
  expect(header, 'kit header').not.toBe('');
  expect(header).not.toContain('rounded-full');
  expect(header).toContain('data-oriz-palette-open');
  expect(header).toContain('data-oriz-logo');
  expect(html).not.toMatch(/class="[^"]*\bsticky\b/);

  const sidebar = html.match(/<nav aria-label="Sidebar"[^]*?<\/nav>/)?.[0] ?? '';
  expect(sidebar, 'kit sidebar').not.toBe('');
  for (const slug of ['compress', 'trim', 'convert', 'to-gif', 'extract-audio', 'screen-recorder']) {
    expect(sidebar).toContain(`href="/tools/video/${slug}/"`);
  }

  const footer = html.match(/<footer[^]*?<\/footer>/)?.[0] ?? '';
  expect(footer).toContain('AGPL-3.0-or-later');
  expect(footer).toContain('>Cookies<');
  expect(html).not.toContain('Cookie policy');
  expect(html).not.toMatch(/\bMIT\b/);
}

describe('kit shell', () => {
  it('hub uses the kit header, sidebar, link cards and footer', () => {
    const html = renderToString(<Hub />);
    check(html);
    expect(html.match(/data-oriz-card-description/g)?.length).toBe(6);
  });

  it('tool page uses the kit frame and marks the current tool', () => {
    const meta = getTool('trim');
    if (!meta) throw new Error('trim missing');
    const html = renderToString(<ToolPage meta={meta} currentPath="/tools/video/trim/" />);
    check(html);
    expect(html).toMatch(/<a href="\/tools\/video\/trim\/" aria-current="page"/);
    expect(html).toContain('data-oriz-card-description');
  });
});
