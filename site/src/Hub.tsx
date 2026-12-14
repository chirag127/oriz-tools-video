import { ArrowRightIcon } from 'lucide-react';
import { Footer, Header } from './components/Chrome.tsx';
import { TOOLS, toolPath } from './registry.ts';

export default function Hub() {
  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-5xl px-4 py-8">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Video tools</h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Free video tools that run in your browser. Your files stay on your device.
        </p>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {TOOLS.map(t => (
            <li key={t.slug}>
              <a
                href={toolPath(t.slug)}
                className="flex h-full flex-col gap-1 rounded-lg border p-4 transition-colors hover:bg-muted"
              >
                <span className="flex items-center justify-between font-semibold">
                  {t.name}
                  <ArrowRightIcon className="size-4 text-muted-foreground" aria-hidden="true" />
                </span>
                <span className="text-sm text-muted-foreground">{t.tagline}</span>
              </a>
            </li>
          ))}
        </ul>
      </main>
      <Footer />
    </>
  );
}
