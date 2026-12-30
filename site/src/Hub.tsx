import { OrizCardGrid } from '@chirag127/oriz-react';
import { Frame, toolCard } from './components/Shell.tsx';
import { BASE, TOOLS } from './registry.ts';

export default function Hub() {
  return (
    <Frame currentPath={BASE}>
      <h1 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">Video tools</h1>
      <p className="mt-2 max-w-2xl text-lg leading-relaxed text-pretty text-muted-foreground">
        Free video tools that run in your browser. Your files stay on your device. Video processing tools download their engine from a public CDN when needed.
      </p>
      <div className="mt-6">
        <OrizCardGrid items={TOOLS.map(toolCard)} label="Video tools" />
      </div>
    </Frame>
  );
}
