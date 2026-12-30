import { Badge } from '@chirag127/oriz-ui';
import { OrizCardGrid } from '@chirag127/oriz-react';
import { ShieldCheckIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { BASE, getTool, toolPath } from '../registry.ts';
import type { ToolMeta } from '../registry.ts';
import { Frame, toolCard } from './Shell.tsx';

// React tool layout inside the kit page frame: H1 and tagline, input and output
// columns, privacy note, how-to steps, FAQ and related tools. Copy comes from the registry.
interface Props {
  meta: ToolMeta;
  input?: ReactNode;
  output?: ReactNode;
  children?: ReactNode;
  /** Current path for the header and sidebar. Default: this tool's path. */
  currentPath?: string;
}

export function ToolPage({ meta, input, output, children, currentPath }: Props) {
  const related = meta.related.map((s) => getTool(s)).filter((t): t is ToolMeta => Boolean(t));
  return (
    <Frame currentPath={currentPath ?? toolPath(meta.slug)}>
      <nav aria-label="Breadcrumb" className="mb-4 text-sm leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">
        <a className="rounded-sm underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" href="/tools/">
          Tools
        </a>{' '}
        /{' '}
        <a className="rounded-sm underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" href={BASE}>
          Video
        </a>{' '}
        / <span aria-current="page">{meta.name}</span>
      </nav>
      <div className="space-y-2 [overflow-wrap:anywhere]">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="min-w-0 text-3xl font-bold tracking-tight text-balance sm:text-4xl">{meta.name}</h1>
          {meta.badge && <Badge variant="secondary">{meta.badge}</Badge>}
        </div>
        <p className="max-w-2xl text-lg leading-relaxed text-pretty text-muted-foreground">{meta.tagline}</p>
      </div>

      <section aria-label={`${meta.name} tool`} data-oriz-tool className="mt-6 min-w-0 rounded-xl border bg-card p-4 shadow-xs [overflow-wrap:anywhere] sm:p-6">
        <div className="grid min-w-0 gap-6 lg:grid-cols-2">
          <div data-oriz-tool-input className="min-w-0">
            <h2 className="mb-3 text-sm font-medium text-muted-foreground">Input</h2>
            {input}
          </div>
          <div data-oriz-tool-output aria-live="polite" className="min-w-0">
            <h2 className="mb-3 text-sm font-medium text-muted-foreground">Output</h2>
            {output}
          </div>
        </div>
        {children}
      </section>

      <p data-oriz-privacy className="mt-4 flex items-start gap-2 text-sm leading-relaxed text-muted-foreground">
        <ShieldCheckIcon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        Your files stay on your device. Nothing is uploaded. {meta.slug !== 'screen-recorder' && 'The video processing engine is downloaded from a public CDN when needed.'}
      </p>

      <section aria-labelledby="how-to" className="mt-12 space-y-4">
        <h2 id="how-to" className="scroll-mt-6 text-2xl font-semibold text-balance">
          How to use {meta.name}
        </h2>
        <ol className="grid gap-4 sm:grid-cols-3">
          {meta.steps.map((step, i) => (
            <li key={step.title} className="min-w-0 rounded-xl border bg-card p-4 [overflow-wrap:anywhere]">
              <p className="text-sm font-medium text-muted-foreground">Step {i + 1}</p>
              <h3 className="mt-1 font-semibold text-balance">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-pretty text-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="faq" className="mt-12 space-y-4">
        <h2 id="faq" className="scroll-mt-6 text-2xl font-semibold text-balance">
          Frequently asked questions
        </h2>
        <div className="divide-y rounded-lg border">
          {meta.faqs.map((faq) => (
            <details key={faq.question} className="group p-4 [overflow-wrap:anywhere]">
              <summary className="cursor-pointer rounded-sm font-medium hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">{faq.question}</summary>
              <p className="mt-3 max-w-prose text-sm leading-relaxed text-pretty text-muted-foreground">{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>

      {related.length > 0 && (
        <section aria-labelledby="related" className="mt-12 space-y-4">
          <h2 id="related" className="scroll-mt-6 text-2xl font-semibold text-balance">
            Related tools
          </h2>
          <OrizCardGrid items={related.map(toolCard)} cols={2} label="Related tools" />
        </section>
      )}
    </Frame>
  );
}
