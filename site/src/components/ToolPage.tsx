import { Badge } from '@chirag127/oriz-shell';
import { ArrowRightIcon, ShieldCheckIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { BASE, getTool } from '../registry.ts';
import type { ToolMeta } from '../registry.ts';
import { Footer, Header } from './Chrome.tsx';

// React version of the oriz-shell ToolPage layout: H1 and tagline, input and output columns,
// privacy note, how-to steps, FAQ and related tools. Copy comes from the registry.
interface Props {
  meta: ToolMeta;
  input?: ReactNode;
  output?: ReactNode;
  children?: ReactNode;
}

export function ToolPage({ meta, input, output, children }: Props) {
  const related = meta.related.map((s) => getTool(s)).filter((t): t is ToolMeta => Boolean(t));
  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-5xl px-4 py-8">
        <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted-foreground">
          <a className="hover:underline" href="/tools/">
            Tools
          </a>{' '}
          /{' '}
          <a className="hover:underline" href={BASE}>
            Video
          </a>{' '}
          / <span aria-current="page">{meta.name}</span>
        </nav>
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{meta.name}</h1>
            {meta.badge && <Badge variant="secondary">{meta.badge}</Badge>}
          </div>
          <p className="text-lg text-muted-foreground">{meta.tagline}</p>
        </div>

        <section aria-label={`${meta.name} tool`} data-oriz-tool className="mt-6 rounded-xl border bg-card p-4 shadow-xs sm:p-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <div data-oriz-tool-input>
              <h2 className="mb-3 text-sm font-medium text-muted-foreground">Input</h2>
              {input}
            </div>
            <div data-oriz-tool-output aria-live="polite">
              <h2 className="mb-3 text-sm font-medium text-muted-foreground">Output</h2>
              {output}
            </div>
          </div>
          {children}
        </section>

        <p data-oriz-privacy className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
          <ShieldCheckIcon className="size-4 shrink-0" aria-hidden="true" />
          Your files stay on your device. Nothing is uploaded.
        </p>

        <section aria-labelledby="how-to" className="mt-12 space-y-4">
          <h2 id="how-to" className="text-2xl font-semibold">
            How to use {meta.name}
          </h2>
          <ol className="grid gap-4 sm:grid-cols-3">
            {meta.steps.map((step, i) => (
              <li key={step.title} className="rounded-lg border p-4">
                <p className="text-sm font-medium text-muted-foreground">Step {i + 1}</p>
                <h3 className="mt-1 font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="faq" className="mt-12 space-y-4">
          <h2 id="faq" className="text-2xl font-semibold">
            Frequently asked questions
          </h2>
          <div className="divide-y rounded-lg border">
            {meta.faqs.map((faq) => (
              <details key={faq.question} className="group p-4">
                <summary className="cursor-pointer font-medium">{faq.question}</summary>
                <p className="mt-3 text-sm text-muted-foreground">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

        {related.length > 0 && (
          <section aria-labelledby="related" className="mt-12 space-y-4">
            <h2 id="related" className="text-2xl font-semibold">
              Related tools
            </h2>
            <ul className="grid gap-4 sm:grid-cols-2">
              {related.map((item) => (
                <li key={item.slug}>
                  <a href={`${BASE}${item.slug}/`} className="group flex h-full flex-col gap-1 rounded-lg border p-4 transition-colors hover:bg-muted">
                    <span className="flex items-center justify-between font-semibold">
                      {item.name}
                      <ArrowRightIcon className="size-4 text-muted-foreground" aria-hidden="true" />
                    </span>
                    <span className="text-sm text-muted-foreground">{item.tagline}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
