import { applyTheme, readTheme, writeTheme } from '@chirag127/oriz-shell/client';
import { MoonIcon, SunIcon } from 'lucide-react';
import { useState } from 'react';
import { BASE, TOOLS } from '../registry.ts';

export function Header() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  const toggle = () => {
    const next = dark ? 'light' : 'dark';
    writeTheme(next);
    applyTheme(document.documentElement, next, false);
    setDark(!dark);
  };
  return (
    <header className="border-b">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-4 py-3">
        <nav aria-label="Primary" className="flex items-center gap-4 text-sm font-medium">
          <a href="/" className="text-base font-bold">
            ORIZ
          </a>
          <a href="/tools/" className="hover:underline">
            Tools
          </a>
          <a href={BASE} className="hover:underline">
            Video
          </a>
        </nav>
        <button
          type="button"
          onClick={toggle}
          aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
          className="rounded-md border p-2 hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          {dark ? <SunIcon className="size-4" aria-hidden="true" /> : <MoonIcon className="size-4" aria-hidden="true" />}
        </button>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="mt-16 border-t">
      <div className="mx-auto w-full max-w-5xl space-y-3 px-4 py-8 text-sm text-muted-foreground">
        <ul className="flex flex-wrap gap-x-4 gap-y-1">
          {TOOLS.map((t) => (
            <li key={t.slug}>
              <a className="hover:underline" href={`${BASE}${t.slug}/`}>
                {t.name}
              </a>
            </li>
          ))}
        </ul>
        <p>Free tools that run in your browser. Your files stay on your device.</p>
        <ul className="flex flex-wrap gap-x-4">
          <li>
            <a className="hover:underline" href="/legal/privacy/">
              Privacy policy
            </a>
          </li>
          <li>
            <a className="hover:underline" href="/legal/terms/">
              Terms of use
            </a>
          </li>
          <li>
            <a className="hover:underline" href="/legal/cookies/">
              Cookie policy
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
