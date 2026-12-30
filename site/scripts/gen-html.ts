// Writes one static HTML shell per tool (and the hub) from src/registry.ts.
// Each shell holds real text for search engines. React replaces it on load.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { shellClasses, themeInitScript } from '@chirag127/oriz-react';
import { BASE, ORIGIN, TOOLS, toolPath } from '../src/registry.ts';
import type { ToolMeta } from '../src/registry.ts';

const root = resolve(import.meta.dirname, '..');

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const jsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c');

function page(opts: {
  title: string;
  description: string;
  canonical: string;
  ld: unknown[];
  tool: string;
  body: string;
}) {
  const ld = opts.ld.map(d => `    <script type="application/ld+json">${jsonLd(d)}</script>`).join('\n');
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${esc(opts.title)}</title>
    <meta name="description" content="${esc(opts.description)}" />
    <link rel="canonical" href="${esc(opts.canonical)}" />
    <meta property="og:title" content="${esc(opts.title)}" />
    <meta property="og:description" content="${esc(opts.description)}" />
    <meta property="og:url" content="${esc(opts.canonical)}" />
    <meta property="og:type" content="website" />
    <meta name="theme-color" content="#f7f5f0" />
    <script>${themeInitScript}</script>
${ld}
  </head>
  <body class="${shellClasses.frame.body}">
    <div id="root" class="flex flex-1 flex-col" data-tool="${esc(opts.tool)}">
${opts.body}
    </div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`;
}

function toolBody(t: ToolMeta) {
  const steps = t.steps.map(s => `<li><strong>${esc(s.title)}.</strong> ${esc(s.text)}</li>`).join('');
  const faqs = t.faqs.map(f => `<h3>${esc(f.question)}</h3><p>${esc(f.answer)}</p>`).join('');
  return `<main><h1>${esc(t.name)}</h1><p>${esc(t.tagline)}</p><p>Runs fully in your browser. Your files never leave your device.${t.slug === 'screen-recorder' ? '' : ' The video processing engine is downloaded from a public CDN when needed.'}</p><h2>How to use ${esc(t.name)}</h2><ol>${steps}</ol><h2>Frequently asked questions</h2>${faqs}</main>`;
}

function write(relPath: string, content: string) {
  const file = resolve(root, relPath);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content);
}

for (const t of TOOLS) {
  const canonical = `${ORIGIN}${toolPath(t.slug)}`;
  const ld = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: t.name,
      url: canonical,
      description: t.description,
      applicationCategory: 'MultimediaApplication',
      operatingSystem: 'Any',
      browserRequirements: 'Requires a modern browser with WebAssembly',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: t.faqs.map(f => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: { '@type': 'Answer', text: f.answer },
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Tools', item: `${ORIGIN}/tools/` },
        { '@type': 'ListItem', position: 2, name: 'Video', item: `${ORIGIN}${BASE}` },
        { '@type': 'ListItem', position: 3, name: t.name, item: canonical },
      ],
    },
  ];
  write(
    `${t.slug}/index.html`,
    page({
      title: `${t.title} | ORIZ Tools`,
      description: t.description,
      canonical,
      ld,
      tool: t.slug,
      body: toolBody(t),
    }),
  );
}

const hubList = TOOLS.map(t => `<li><a href="${toolPath(t.slug)}">${esc(t.name)}</a>: ${esc(t.tagline)}</li>`).join('');
write(
  'index.html',
  page({
    title: 'Free Online Video Tools | ORIZ Tools',
    description:
      'Compress, trim, convert and record video, make GIFs and extract audio. Everything runs in your browser and nothing is uploaded.',
    canonical: `${ORIGIN}${BASE}`,
    ld: [
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: 'Video tools',
        url: `${ORIGIN}${BASE}`,
        hasPart: TOOLS.map(t => ({ '@type': 'WebApplication', name: t.name, url: `${ORIGIN}${toolPath(t.slug)}` })),
      },
    ],
    tool: '',
    body: `<main><h1>Video tools</h1><p>Free video tools that run in your browser. Video processing tools download their engine from a public CDN when needed.</p><ul>${hubList}</ul></main>`, 
  }),
);

console.log(`Wrote ${TOOLS.length + 1} HTML files.`);
